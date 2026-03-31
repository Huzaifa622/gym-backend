import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TraineeService } from './trainee.service';
import { TraineeController } from './trainee.controller';
import { Trainee, TraineeSchema } from '../schemas/trainee.schema';
import { GymClass, GymClassSchema } from '../schemas/class.schema';
import { Enrollment, EnrollmentSchema } from '../schemas/enrollment.schema';
import { Payment, PaymentSchema } from '../schemas/payment.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Trainee.name, schema: TraineeSchema },
      { name: GymClass.name, schema: GymClassSchema },
      { name: Enrollment.name, schema: EnrollmentSchema },
      { name: Payment.name, schema: PaymentSchema },
    ]),
  ],
  controllers: [TraineeController],
  providers: [TraineeService],
})
export class TraineeModule {}
