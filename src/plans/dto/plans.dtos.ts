import { IsString, IsNotEmpty, IsNumber, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PlanType } from '../../schemas/plan.schema';

export class CreatePlanDto {
  @ApiProperty({ example: 'Gold Membership', description: 'Name of the subscription plan' })
  @IsString()
  @IsNotEmpty()
  planName: string;

  @ApiProperty({ example: 499.99, description: 'Total cost for the plan' })
  @IsNumber()
  fees: number;

  @ApiProperty({ example: 12, description: 'Duration of the plan in months' })
  @IsNumber()
  duration: number;

  @ApiProperty({ enum: PlanType, example: PlanType.BASIC, description: 'Billing frequency type' })
  @IsEnum(PlanType)
  planType: PlanType;
}

export class UpdatePlanDto {
  @ApiProperty({ example: 'Platinum Membership', description: 'Updated plan name', required: false })
  @IsString()
  @IsOptional()
  planName?: string;

  @ApiProperty({ example: 549.99, description: 'Updated fees', required: false })
  @IsNumber()
  @IsOptional()
  fees?: number;

  @ApiProperty({ example: 24, description: 'Updated duration in months', required: false })
  @IsNumber()
  @IsOptional()
  duration?: number;

  @ApiProperty({ enum: PlanType, example: PlanType.PREMIUM, description: 'Updated plan type', required: false })
  @IsEnum(PlanType)
  @IsOptional()
  planType?: PlanType;
}
