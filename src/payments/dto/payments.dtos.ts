import { IsString, IsNotEmpty, IsNumber, IsEnum, IsMongoId } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod } from '../../schemas/payment.schema';

export class CreatePaymentDto {
  @ApiProperty({ example: '65f1a2b3c4d5e6f7a8b9c0d1', description: 'Trainee ID as Mongo ObjectId' })
  @IsMongoId()
  @IsNotEmpty()
  traineeId: string;

  @ApiProperty({ example: 49.99, description: 'Payment amount' })
  @IsNumber()
  price: number;

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.CASH, description: 'Method of payment' })
  @IsEnum(PaymentMethod)
  method: PaymentMethod;
}
