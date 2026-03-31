import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Trainee, TraineeDocument } from '../schemas/trainee.schema';
import { GymClass, GymClassDocument } from '../schemas/class.schema';
import { Enrollment, EnrollmentDocument, EnrollmentStatus } from '../schemas/enrollment.schema';
import { Payment, PaymentDocument } from '../schemas/payment.schema';
import { UpdateTraineeDto } from './dto/update-trainee.dto';

@Injectable()
export class TraineeService {
  constructor(
    @InjectModel(Trainee.name) private traineeModel: Model<TraineeDocument>,
    @InjectModel(GymClass.name) private classModel: Model<GymClassDocument>,
    @InjectModel(Enrollment.name) private enrollmentModel: Model<EnrollmentDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
  ) {}

  async getProfile(userId: string) {
    const trainee = await this.traineeModel.findOne({ userId } as any).populate('planId').populate('trainerId').exec();
    if (!trainee) throw new NotFoundException('Trainee profile not found');
    return trainee;
  }

  async updateProfile(userId: string, dto: UpdateTraineeDto) {
    const updateData: any = {};
    if (dto.trainerId) updateData.trainerId = new Types.ObjectId(dto.trainerId);

    const trainee = await this.traineeModel.findOneAndUpdate({ userId } as any, updateData, { new: true }).exec();
    if (!trainee) throw new NotFoundException('Trainee profile not found');
    return trainee;
  }

  async getPlan(userId: string) {
    const trainee = await this.getProfile(userId);
    return trainee.planId;
  }

  async getClasses(userId: string) {
    const trainee = await this.getProfile(userId);
    return this.enrollmentModel.find({ traineeId: trainee._id, status: EnrollmentStatus.ACTIVE } as any)
      .populate('classId')
      .exec();
  }

  async enrollInClass(userId: string, classIdStr: string) {
    const trainee = await this.getProfile(userId);
    const gymClass = await this.classModel.findById(classIdStr).exec();
    
    if (!gymClass) throw new NotFoundException('Class not found');
    if (gymClass.enrolledCount >= gymClass.capacity) {
      throw new BadRequestException('Class is already at full capacity');
    }

    const existing = await this.enrollmentModel.findOne({ 
      traineeId: trainee._id, 
      classId: gymClass._id,
      status: EnrollmentStatus.ACTIVE 
    } as any).exec();

    if (existing) throw new BadRequestException('Already enrolled in this class');

    const enrollment = new this.enrollmentModel({
      traineeId: trainee._id,
      classId: gymClass._id,
      status: EnrollmentStatus.ACTIVE,
    });

    await enrollment.save();
    
    gymClass.enrolledCount += 1;
    await gymClass.save();

    return { message: 'Successfully enrolled in class', enrollment };
  }

  async unenrollFromClass(userId: string, classIdStr: string) {
    const trainee = await this.getProfile(userId);
    
    const enrollment = await this.enrollmentModel.findOne({ 
      traineeId: trainee._id, 
      classId: new Types.ObjectId(classIdStr),
      status: EnrollmentStatus.ACTIVE 
    } as any).exec();

    if (!enrollment) throw new NotFoundException('Active enrollment not found for this class');

    enrollment.status = EnrollmentStatus.DROPPED;
    await enrollment.save();

    const gymClass = await this.classModel.findById(classIdStr).exec();
    if (gymClass && gymClass.enrolledCount > 0) {
      gymClass.enrolledCount -= 1;
      await gymClass.save();
    }

    return { message: 'Successfully unenrolled from class' };
  }

  async getPayments(userId: string) {
    const trainee = await this.getProfile(userId);
    return this.paymentModel.find({ traineeId: trainee._id } as any).sort({ paymentDate: -1 }).exec();
  }
}
