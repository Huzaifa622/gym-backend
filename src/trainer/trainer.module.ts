import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TrainerService } from './trainer.service';
import { TrainerController } from './trainer.controller';
import { Trainer, TrainerSchema } from '../schemas/trainer.schema';
import { GymClass, GymClassSchema } from '../schemas/class.schema';
import { Trainee, TraineeSchema } from '../schemas/trainee.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Trainer.name, schema: TrainerSchema },
      { name: GymClass.name, schema: GymClassSchema },
      { name: Trainee.name, schema: TraineeSchema },
    ]),
  ],
  controllers: [TrainerController],
  providers: [TrainerService],
})
export class TrainerModule {}
