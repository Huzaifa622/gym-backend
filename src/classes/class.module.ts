import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClassService } from './class.service';
import { ClassController } from './class.controller';
import { GymClass, GymClassSchema } from '../schemas/class.schema';
import { Enrollment, EnrollmentSchema } from '../schemas/enrollment.schema';
import { Trainer, TrainerSchema } from '../schemas/trainer.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: GymClass.name, schema: GymClassSchema },
      { name: Enrollment.name, schema: EnrollmentSchema },
      { name: Trainer.name, schema: TrainerSchema },
    ]),
  ],
  controllers: [ClassController],
  providers: [ClassService],
  exports: [ClassService],
})
export class ClassModule {}
