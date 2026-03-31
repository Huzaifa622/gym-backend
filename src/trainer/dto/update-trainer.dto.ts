import { IsString, IsNumber, IsOptional, IsArray, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { TrainerLevel } from '../../schemas/trainer.schema';

class AvailabilityDto {
  @ApiProperty({ example: 'Monday', description: 'Day of the week' })
  @IsString()
  day: string;

  @ApiProperty({ example: '08:00', description: 'Start time' })
  @IsString()
  from: string;

  @ApiProperty({ example: '16:00', description: 'End time' })
  @IsString()
  to: string;
}

export class UpdateTrainerDto {
  @ApiProperty({ example: 'John Wick', description: 'Updated name', required: false })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 60, description: 'Updated hourly fees', required: false })
  @IsNumber()
  @IsOptional()
  fees?: number;

  @ApiProperty({ example: 'Mixed Martial Arts', description: 'Updated specialty', required: false })
  @IsString()
  @IsOptional()
  specialty?: string;

  @ApiProperty({ 
    type: [AvailabilityDto],
    example: [{ day: 'Tuesday', from: '10:00', to: '18:00' }],
    description: 'Updated availability schedule',
    required: false 
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AvailabilityDto)
  @IsOptional()
  availability?: AvailabilityDto[];

  @ApiProperty({ example: 10, description: 'Updated years of experience', required: false })
  @IsNumber()
  @IsOptional()
  experience?: number;

  @ApiProperty({ enum: TrainerLevel, example: TrainerLevel.ADVANCED, description: 'Updated trainer level', required: false })
  @IsEnum(TrainerLevel)
  @IsOptional()
  level?: TrainerLevel;
}
