import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export enum PlanType {
  BASIC = 'basic',
  STANDARD = 'standard',
  PREMIUM = 'premium',
  CUSTOM = 'custom',
}

export type PlanDocument = Plan & Document;

@Schema({ timestamps: true })
export class Plan {
  @Prop({ required: true })
  planName: string;

  @Prop({ required: true, min: 0 })
  fees: number;

  @Prop({ required: true, min: 1 })
  duration: number; // in days

  @Prop({ type: String, enum: PlanType, required: true })
  planType: PlanType;
}

export const PlanSchema = SchemaFactory.createForClass(Plan);
