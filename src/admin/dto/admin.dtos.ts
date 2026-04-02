import { IsEmail, IsNotEmpty, IsNumber, IsString, IsEnum, ValidateNested, IsArray, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { TrainerLevel } from '../../schemas/trainer.schema';
import { CreatePlanDto } from '../../plans/dto/plans.dtos';

// Re-export for backward compatibility
export { CreatePlanDto };

class AvailabilityDto {
  @ApiProperty({ example: 'Monday', description: 'Day of the week' })
  @IsString()
  day: string;

  @ApiProperty({ example: '09:00', description: 'Start time' })
  @IsString()
  from: string;

  @ApiProperty({ example: '17:00', description: 'End time' })
  @IsString()
  to: string;
}

export class CreateTrainerDto {
  @ApiProperty({ example: 'trainer@gym.com', description: 'Institutional email for the trainer' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'John Doe', description: 'Full name of the trainer' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 50, description: 'Hourly fees or monthly base fee' })
  @IsNumber()
  @IsNotEmpty()
  fees: number;

  @ApiProperty({ example: 'Bodybuilding, Yoga', description: 'Primary specialties' })
  @IsString()
  @IsNotEmpty()
  specialty: string;

  @ApiProperty({
    type: [AvailabilityDto],
    example: [{ day: 'Monday', from: '09:00', to: '17:00' }],
    description: 'Weekly availability schedule'
  })
  @IsArray()
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => AvailabilityDto)
  availability: AvailabilityDto[];

  @ApiProperty({ example: 5, description: 'Years of professional experience' })
  @IsNumber()
  @IsNotEmpty()
  experience: number;

  @ApiProperty({ enum: TrainerLevel, example: TrainerLevel.EXPERT, description: 'Trainer proficiency level' })
  @IsEnum(TrainerLevel)
  @IsNotEmpty()
  level: TrainerLevel;
}

export class CreateTraineeDto {
  @ApiProperty({ example: 'trainee@example.com', description: 'User email for login' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'Jane Smith', description: 'Full name of the trainee' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 100, description: 'Membership/Plan fees' })
  @IsNumber()
  @IsNotEmpty()
  fees: number;

  @ApiProperty({ example: 'plan_id_123', description: 'The unique ID of the selected subscription plan' })
  @IsString()
  @IsNotEmpty()
  planId: string;

  @ApiProperty({ example: 'trainer_id_789', description: 'The unique ID of the assigned trainer', required: false })
  @IsString()
  @IsOptional()
  trainerId?: string;
}

export class AssignTrainerDto {
  @ApiProperty({ example: 'trainee_id_123', description: 'The unique ID of the trainee' })
  @IsString()
  @IsNotEmpty()
  traineeId: string;

  @ApiProperty({ example: 'trainer_id_789', description: 'The unique ID of the trainer' })
  @IsString()
  @IsNotEmpty()
  trainerId: string;

  @ApiProperty({ example: 50, description: 'Trainer fees for this assignment' })
  @IsNumber()
  @IsNotEmpty()
  trainerFees: number;
}
