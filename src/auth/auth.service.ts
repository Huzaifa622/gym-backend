import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../schemas/user.schema';
import { MailService } from '../mail/mail.service';
import { VerifyOtpDto, SetPasswordDto, LoginDto, ResendOtpDto } from './dto/auth.dtos';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) {}

  async verifyOtp({ email, otp }: VerifyOtpDto) {
    const user = await this.userModel.findOne({ email }).select('+otp +otpExpiry').exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isVerified) {
      throw new BadRequestException('User is already verified');
    }

    if (!user.otp || !user.otpExpiry) {
      throw new BadRequestException('No OTP found for this user');
    }

    if (new Date() > user.otpExpiry) {
      throw new BadRequestException('OTP has expired');
    }

    const isOtpValid = await bcrypt.compare(otp, user.otp);
    if (!isOtpValid) {
      throw new UnauthorizedException('Invalid OTP');
    }

    // Generate short-lived setup token
    const setupToken = this.jwtService.sign(
      { sub: user.userId, email: user.email, purpose: 'setup' },
      {
        secret: this.configService.get<string>('jwt.setupSecret'),
        expiresIn: this.configService.get<string>('jwt.setupExpiry') as any,
      },
    );

    return {
      message: 'OTP verified successfully. Proceed to set password.',
      setupToken,
    };
  }

  async setPassword({ email, newPassword }: SetPasswordDto, setupToken: string) {
    try {
      const payload = this.jwtService.verify(setupToken, {
        secret: this.configService.get<string>('jwt.setupSecret'),
      });
      if (payload.purpose !== 'setup' || payload.email !== email) {
        throw new UnauthorizedException('Invalid setup token');
      }
    } catch (e) {
      if (e instanceof UnauthorizedException) throw e;
      throw new UnauthorizedException('Invalid or expired setup token');
    }
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    user.password = hashedPassword;
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    
    await user.save();

    return this.generateTokens(user);
  }

  async login({ email, password }: LoginDto) {
    const user = await this.userModel.findOne({ email }).select('+password').exec();
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isVerified) {
      throw new UnauthorizedException('Please verify your account first');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password as string);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.generateTokens(user);
  }

  async resendOtp({ email }: ResendOtpDto) {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.isVerified) {
      throw new BadRequestException('User is already verified');
    }

    const plainOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(plainOtp, 10);
    const expiryDate = new Date();
    expiryDate.setMinutes(expiryDate.getMinutes() + 15);

    user.otp = hashedOtp;
    user.otpExpiry = expiryDate;
    await user.save();

    await this.mailService.sendResendOtp(email, plainOtp);

    return { message: 'OTP resent successfully' };
  }

  async generateTokens(user: UserDocument) {
    const payload = { sub: user.userId, userId: user._id, role: user.role, email: user.email };

    const token = await this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>('jwt.secret'),
      expiresIn: this.configService.get<string>('jwt.expiry') as any,
    });

    return { token, role: user.role };
  }
}
