import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from './user.schema';

export enum TrainerLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert',
}

export type TrainerDocument = Trainer & Document;

@Schema({ timestamps: true })
export class Trainer {
  @Prop({ unique: true, required: true })
  trainerId: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: User;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, min: 0 })
  fees: number;

  @Prop({ required: true })
  specialty: string;

  @Prop([{ day: String, from: String, to: String }])
  availability: { day: string; from: string; to: string }[];

  @Prop({ required: true, min: 0 })
  experience: number; // years

  @Prop({ type: String, enum: TrainerLevel, required: true })
  level: TrainerLevel;

  @Prop()
  profilePic?: string; // Cloudinary URL
}

export const TrainerSchema = SchemaFactory.createForClass(Trainer);
