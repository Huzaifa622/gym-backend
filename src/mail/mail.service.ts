import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private mailerService: MailerService) {}

  async sendWelcomeOtp(email: string, otp: string) {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Welcome to Gym Management - Setup Your Account',
        template: './otp-welcome',
        context: { otp },
      });
      this.logger.log(`Setup OTP sent to ${email}`);
    } catch (error: any) {
      this.logger.error(`Failed to send Welcome OTP to ${email}`, error.stack);
      throw error;
    }
  }

  async sendResendOtp(email: string, otp: string) {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'Gym Management - Your New OTP',
        template: './otp-resend',
        context: { otp },
      });
      this.logger.log(`Resend OTP sent to ${email}`);
    } catch (error: any) {
      this.logger.error(`Failed to send Resend OTP to ${email}`, error.stack);
      throw error;
    }
  }
}
