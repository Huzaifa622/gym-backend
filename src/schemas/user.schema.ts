import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum UserRole {
  ADMIN = 'admin',
  TRAINER = 'trainer',
  TRAINEE = 'trainee',
}

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ unique: true, required: true })
  userId: string;

  @Prop({ type: String, enum: UserRole, required: true })
  role: UserRole;

  @Prop({ unique: true, index: true, required: true })
  email: string;

  @Prop({ required: true })
  name: string;

  @Prop({ select: false })
  password?: string;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop({ select: false })
  otp?: string;

  @Prop()
  otpExpiry?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
