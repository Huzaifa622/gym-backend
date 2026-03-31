import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Trainer } from './trainer.schema';

export enum ClassStatus {
  SCHEDULED = 'scheduled',
  ACTIVE = 'active',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export type GymClassDocument = GymClass & Document;

@Schema({ timestamps: true })
export class GymClass {
  @Prop({ required: true })
  className: string;

  @Prop({ required: true })
  scheduledTime: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Trainer', required: true })
  trainerId: Trainer;

  @Prop({ required: true, min: 1 })
  capacity: number;

  @Prop({ default: 0, min: 0 })
  enrolledCount: number;

  @Prop({ type: String, enum: ClassStatus, default: ClassStatus.SCHEDULED })
  status: ClassStatus;
}

export const GymClassSchema = SchemaFactory.createForClass(GymClass);
