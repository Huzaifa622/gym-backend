import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { MailModule } from './mail/mail.module';
import { AuthModule } from './auth/auth.module';
import { AdminModule } from './admin/admin.module';
import { TrainerModule } from './trainer/trainer.module';
import { TraineeModule } from './trainee/trainee.module';
import { ClassModule } from './classes/class.module';
import { PlanModule } from './plans/plan.module';
import { PaymentModule } from './payments/payment.module';
import { InventoryModule } from './inventory/inventory.module';
import { SeedModule } from './seed/seed.module';
import configuration from './config/configuration';
import { configValidationSchema } from './config/config.validation';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema: configValidationSchema,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('database.uri'),
      }),
      inject: [ConfigService],
    }),
    MailModule,
    AuthModule,
    AdminModule,
    TrainerModule,
    TraineeModule,
    ClassModule,
    PlanModule,
    PaymentModule,
    InventoryModule,
    SeedModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
