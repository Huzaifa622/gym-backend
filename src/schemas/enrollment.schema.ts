import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { GymClass } from './class.schema';
import { Trainee } from './trainee.schema';

export enum EnrollmentStatus {
  ACTIVE = 'active',
  DROPPED = 'dropped',
}

export type EnrollmentDocument = Enrollment & Document;

@Schema({ timestamps: true })
export class Enrollment {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'GymClass', required: true })
  classId: GymClass;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Trainee', required: true })
  traineeId: Trainee;

  @Prop({ default: Date.now })
  enrolledAt: Date;

  @Prop({ type: String, enum: EnrollmentStatus, default: EnrollmentStatus.ACTIVE })
  status: EnrollmentStatus;
}

export const EnrollmentSchema = SchemaFactory.createForClass(Enrollment);
