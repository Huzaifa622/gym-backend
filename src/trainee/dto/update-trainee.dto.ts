import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTraineeDto {
  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d1', description: 'Assigned trainer ID', required: false })
  @IsString()
  @IsOptional()
  trainerId?: string;
}
