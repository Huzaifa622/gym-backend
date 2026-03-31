import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { GymClass, GymClassDocument } from '../schemas/class.schema';
import { Enrollment, EnrollmentDocument } from '../schemas/enrollment.schema';
import { CreateClassDto, UpdateClassDto } from './dto/classes.dtos';
import { Trainer, TrainerDocument } from '../schemas/trainer.schema';

@Injectable()
export class ClassService {
  constructor(
    @InjectModel(GymClass.name) private classModel: Model<GymClassDocument>,
    @InjectModel(Enrollment.name) private enrollmentModel: Model<EnrollmentDocument>,
    @InjectModel(Trainer.name) private trainerModel: Model<TrainerDocument>,
  ) {}

  async createClass(dto: CreateClassDto) {
    const trainer = await this.trainerModel.findById(dto.trainerId).exec();
    if (!trainer) throw new NotFoundException('Trainer not found');

    const newClass = new this.classModel({
      ...dto,
      trainerId: new Types.ObjectId(dto.trainerId),
      scheduledTime: new Date(dto.scheduledTime),
    });
    return newClass.save();
  }

  async getClasses() {
    return this.classModel.find().populate('trainerId', 'name specialty level').exec();
  }

  async getClassById(id: string) {
    const gymClass = await this.classModel.findById(id).populate('trainerId', 'name specialty level').exec();
    if (!gymClass) throw new NotFoundException('Class not found');
    return gymClass;
  }

  async updateClass(id: string, dto: UpdateClassDto) {
    const updateData: any = { ...dto };
    if (dto.trainerId) updateData.trainerId = new Types.ObjectId(dto.trainerId);
    if (dto.scheduledTime) updateData.scheduledTime = new Date(dto.scheduledTime);

    const gymClass = await this.classModel.findByIdAndUpdate(id, updateData, { new: true }).exec();
    if (!gymClass) throw new NotFoundException('Class not found');
    return gymClass;
  }

  async deleteClass(id: string) {
    const gymClass = await this.classModel.findByIdAndDelete(id).exec();
    if (!gymClass) throw new NotFoundException('Class not found');
    return { message: 'Class deleted successfully' };
  }

  async getClassEnrollments(id: string) {
    return this.enrollmentModel.find({ classId: new Types.ObjectId(id) } as any)
      .populate('traineeId')
      .exec();
  }
}
