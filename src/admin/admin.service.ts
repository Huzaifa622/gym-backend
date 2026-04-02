import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { User, UserDocument, UserRole } from '../schemas/user.schema';
import { Trainer, TrainerDocument } from '../schemas/trainer.schema';
import { Trainee, TraineeDocument } from '../schemas/trainee.schema';
import { Plan, PlanDocument } from '../schemas/plan.schema';
import { Payment, PaymentDocument } from '../schemas/payment.schema';
import { GymClass, GymClassDocument } from '../schemas/class.schema';
import { MailService } from '../mail/mail.service';
import { CreateTrainerDto, CreateTraineeDto, AssignTrainerDto } from './dto/admin.dtos';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Trainer.name) private trainerModel: Model<TrainerDocument>,
    @InjectModel(Trainee.name) private traineeModel: Model<TraineeDocument>,
    @InjectModel(Plan.name) private planModel: Model<PlanDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(GymClass.name) private classModel: Model<GymClassDocument>,
    private mailService: MailService,
    private configService: ConfigService,
  ) { }

  private async createInitialUser(email: string, name: string, role: UserRole) {
    const existing = await this.userModel.findOne({ email }).exec();
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const plainOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(plainOtp, 10);
    const placeholderPassword = await bcrypt.hash(uuidv4(), 10); // Random placeholder

    const otpExpiryMinutes = this.configService.get<string>('OTP_EXPIRATION') || '24h';
    const expiryDate = new Date();
    if (otpExpiryMinutes.endsWith('h')) {
      expiryDate.setHours(expiryDate.getHours() + parseInt(otpExpiryMinutes));
    } else if (otpExpiryMinutes.endsWith('m')) {
      expiryDate.setMinutes(expiryDate.getMinutes() + parseInt(otpExpiryMinutes));
    } else {
      expiryDate.setMinutes(expiryDate.getMinutes() + 15); // Fallback
    }

    const user = new this.userModel({
      userId: uuidv4(),
      role,
      email,
      name,
      password: placeholderPassword,
      isVerified: false,
      otp: hashedOtp,
      otpExpiry: expiryDate,
    });

    await user.save();

    // Send email asynchronously
    this.mailService.sendWelcomeOtp(email, plainOtp).catch((err: any) => console.error('Mail delivery failed', err));

    return user;
  }

  async createTrainer(dto: CreateTrainerDto) {
    const user = await this.createInitialUser(dto.email, dto.name, UserRole.TRAINER);

    const trainer = new this.trainerModel({
      trainerId: uuidv4(),
      userId: user._id,
      name: dto.name,
      fees: dto.fees,
      specialty: dto.specialty,
      availability: dto.availability,
      experience: dto.experience,
      level: dto.level,
    });

    await trainer.save();
    return { message: 'Trainer created successfully. Setup email sent.' };
  }

  async createTrainee(dto: CreateTraineeDto) {
    const plan = await this.planModel.findById(dto.planId).exec();
    if (!plan) throw new NotFoundException('Plan not found');

    if (dto.trainerId) {
      const trainer = await this.trainerModel.findById(dto.trainerId).exec();
      if (!trainer) throw new NotFoundException('Trainer not found');
    }

    const user = await this.createInitialUser(dto.email, dto.name, UserRole.TRAINEE);

    const trainee = new this.traineeModel({
      userId: user._id,
      fees: dto.fees,
      planId: new Types.ObjectId(dto.planId),
      trainerId: dto.trainerId ? new Types.ObjectId(dto.trainerId) : undefined,
    });

    await trainee.save();
    return { message: 'Trainee created successfully. Setup email sent.' };
  }

  async getTrainers() {
    return this.trainerModel.find().populate('userId', 'email name isVerified').exec();
  }

  async getTrainees() {
    return this.traineeModel.find().populate('userId', 'email name isVerified').populate('planId').populate('trainerId').exec();
  }

  // Basic endpoints for Plans
  async createPlan(dto: any) {
    const plan = new this.planModel(dto);
    return plan.save();
  }

  async getPlans() {
    return this.planModel.find().exec();
  }

  async getPayments() {
    return this.paymentModel.find().populate({
      path: 'traineeId',
      populate: { path: 'userId', select: 'email name' } // Though name is not on user schema, standard population structure
    }).exec();
  }

  async getStats() {
    const [trainersCount, traineesCount, revenueData, trainers] = await Promise.all([
      this.trainerModel.countDocuments().exec(),
      this.traineeModel.countDocuments().exec(),
      this.paymentModel.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$price' } } }
      ]).exec(),
      this.trainerModel.find().exec(),
    ]);

    const totalRevenue = revenueData[0]?.total || 0;

    // Calculate trainer fees (sum of all trainer's fixed fees)
    // In a real system, this might be more complex (e.g., monthly payouts),
    // but here we'll sum up trainer fees for the month.
    const trainerFees = trainers.reduce((sum, t) => sum + (t.fees || 0), 0);
    const netProfit = totalRevenue - trainerFees;

    return {
      totalTrainers: trainersCount,
      totalTrainees: traineesCount,
      totalRevenue,
      trainerFees,
      netProfit,
    };
  }

  async getFinance() {
    const stats = await this.getStats();
    const payments = await this.getPayments();

    // Map payments to the transaction format expected by frontend
    const transactions = payments.map(p => ({
      id: p._id,
      user: (p.traineeId as any)?.userId?.name || (p.traineeId as any)?.userId?.email || 'Unknown',
      amount: p.price,
      date: p.paymentDate,
      type: 'Fee',
    }));

    return {
      ...stats,
      transactions,
    };
  }

  async assignTrainer(dto: AssignTrainerDto) {
    const trainee = await this.traineeModel.findById(dto.traineeId).exec();
    if (!trainee) throw new NotFoundException('Trainee not found');

    const trainer = await this.trainerModel.findById(dto.trainerId).exec();
    if (!trainer) throw new NotFoundException('Trainer not found');

    trainee.trainerId = trainer._id as any;
    trainee.trainerFees = dto.trainerFees;
    await trainee.save();

    return { message: 'Trainee assigned to trainer successfully' };
  }

  async getClasses() {
    return this.classModel.find().populate('trainerId', 'name specialty level').exec();
  }
}
