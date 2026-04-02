import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from './user.schema';
import { Plan } from './plan.schema';
import { Trainer } from './trainer.schema';

export enum TraineeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
}

export type TraineeDocument = Trainee & Document;

@Schema({ timestamps: true })
export class Trainee {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: User;

  @Prop({ required: true, min: 0 })
  fees: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Plan', required: true })
  planId: Plan;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Trainer' })
  trainerId?: Trainer;

  @Prop({ min: 0 })
  trainerFees?: number;

  @Prop({ required: true, default: Date.now })
  joiningDate: Date;

  @Prop()
  lastActive?: Date;

  @Prop({ type: String, enum: TraineeStatus, default: TraineeStatus.INACTIVE })
  status: TraineeStatus;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Payment' })
  paymentId?: any; // To avoid circular dependency immediately, resolve precisely if needed.
}

export const TraineeSchema = SchemaFactory.createForClass(Trainee);
