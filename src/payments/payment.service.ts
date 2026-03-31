import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payment, PaymentDocument, PaymentStatus } from '../schemas/payment.schema';
import { Trainee, TraineeDocument } from '../schemas/trainee.schema';
import { CreatePaymentDto } from './dto/payments.dtos';

@Injectable()
export class PaymentService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Trainee.name) private traineeModel: Model<TraineeDocument>,
  ) {}

  async createPayment(dto: CreatePaymentDto) {
    const trainee = await this.traineeModel.findById(dto.traineeId).exec();
    if (!trainee) throw new NotFoundException('Trainee not found');

    const payment = new this.paymentModel({
      traineeId: new Types.ObjectId(dto.traineeId),
      price: dto.price,
      method: dto.method,
      status: PaymentStatus.COMPLETED, // Automatically marking as completed for this flow, realistically pending until gateway callback.
    });

    return payment.save();
  }

  async getPayments() {
    return this.paymentModel.find()
      .populate({ path: 'traineeId', populate: { path: 'userId', select: 'email' } })
      .sort({ paymentDate: -1 })
      .exec();
  }

  async getPaymentById(id: string) {
    const payment = await this.paymentModel.findById(id).populate('traineeId').exec();
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }
}
