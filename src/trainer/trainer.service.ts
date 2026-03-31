import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { v2 as cloudinary } from 'cloudinary';
import { ConfigService } from '@nestjs/config';
import { Trainer, TrainerDocument } from '../schemas/trainer.schema';
import { GymClass, GymClassDocument } from '../schemas/class.schema';
import { Trainee, TraineeDocument } from '../schemas/trainee.schema';
import { UpdateTrainerDto } from './dto/update-trainer.dto';

@Injectable()
export class TrainerService {
  constructor(
    @InjectModel(Trainer.name) private trainerModel: Model<TrainerDocument>,
    @InjectModel(GymClass.name) private classModel: Model<GymClassDocument>,
    @InjectModel(Trainee.name) private traineeModel: Model<TraineeDocument>,
    private configService: ConfigService,
  ) {
    cloudinary.config({
      cloud_name: this.configService.get('cloudinary.cloudName'),
      api_key: this.configService.get('cloudinary.apiKey'),
      api_secret: this.configService.get('cloudinary.apiSecret'),
    });
  }

  async getProfile(userId: string) {
    const trainer = await this.trainerModel.findOne({ userId } as any).exec();
    if (!trainer) throw new NotFoundException('Trainer profile not found');
    return trainer;
  }

  async updateProfile(userId: string, dto: UpdateTrainerDto) {
    const trainer = await this.trainerModel.findOneAndUpdate({ userId } as any, dto, { new: true }).exec();
    if (!trainer) throw new NotFoundException('Trainer profile not found');
    return trainer;
  }

  async uploadProfilePicture(userId: string, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file provided');

    const trainer = await this.trainerModel.findOne({ userId } as any).exec();
    if (!trainer) throw new NotFoundException('Trainer profile not found');

    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { folder: 'gym-trainers' },
        (error, result) => {
          if (error) return reject(error);
          resolve(result as any);
        },
      );
      uploadStream.end(file.buffer);
    });

    trainer.profilePic = result.secure_url;
    await trainer.save();

    return { message: 'Profile picture updated', profilePic: result.secure_url };
  }

  async getClasses(userId: string) {
    const trainer = await this.getProfile(userId);
    return this.classModel.find({ trainerId: trainer._id } as any).exec();
  }

  async getTrainees(userId: string) {
    const trainer = await this.getProfile(userId);
    return this.traineeModel.find({ trainerId: trainer._id } as any).populate('userId', 'email').populate('planId').exec();
  }

  async getSchedule(userId: string) {
    const trainer = await this.getProfile(userId);
    return trainer.availability;
  }
}
