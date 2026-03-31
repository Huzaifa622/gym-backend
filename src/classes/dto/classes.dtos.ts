import { IsString, IsNotEmpty, IsDateString, IsNumber, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ClassStatus } from '../../schemas/class.schema';

export class CreateClassDto {
  @ApiProperty({ example: 'Morning Yoga', description: 'Name of the gym class' })
  @IsString()
  @IsNotEmpty()
  className: string;

  @ApiProperty({ example: '2026-03-20T10:00:00Z', description: 'Scheduled ISO date-time for the class' })
  @IsDateString()
  scheduledTime: string;

  @ApiProperty({ example: 'trainer_id_123', description: 'Associated trainer ID' })
  @IsString()
  @IsNotEmpty()
  trainerId: string;

  @ApiProperty({ example: 20, description: 'Maximum capacity for this class' })
  @IsNumber()
  capacity: number;
}

export class UpdateClassDto {
  @ApiProperty({ example: 'Morning Yoga Advanced', description: 'Updated class name', required: false })
  @IsString()
  @IsOptional()
  className?: string;

  @ApiProperty({ example: '2026-03-20T11:00:00Z', description: 'Updated scheduled time', required: false })
  @IsDateString()
  @IsOptional()
  scheduledTime?: string;

  @ApiProperty({ example: 'trainer_id_456', description: 'Updated trainer ID', required: false })
  @IsString()
  @IsOptional()
  trainerId?: string;

  @ApiProperty({ example: 25, description: 'Updated capacity', required: false })
  @IsNumber()
  @IsOptional()
  capacity?: number;

  @ApiProperty({ enum: ClassStatus, example: ClassStatus.SCHEDULED, description: 'Class lifecycle status', required: false })
  @IsEnum(ClassStatus)
  @IsOptional()
  status?: ClassStatus;
}
