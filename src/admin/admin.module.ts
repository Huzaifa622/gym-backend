import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { User, UserSchema } from '../schemas/user.schema';
import { Trainer, TrainerSchema } from '../schemas/trainer.schema';
import { Trainee, TraineeSchema } from '../schemas/trainee.schema';
import { Plan, PlanSchema } from '../schemas/plan.schema';
import { Payment, PaymentSchema } from '../schemas/payment.schema';
import { GymClass, GymClassSchema } from '../schemas/class.schema';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Trainer.name, schema: TrainerSchema },
      { name: Trainee.name, schema: TraineeSchema },
      { name: Plan.name, schema: PlanSchema },
      { name: Payment.name, schema: PaymentSchema },
      { name: GymClass.name, schema: GymClassSchema },
    ]),
    MailModule,
    ConfigModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule { }
