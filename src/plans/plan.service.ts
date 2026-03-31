import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Plan, PlanDocument } from '../schemas/plan.schema';
import { CreatePlanDto, UpdatePlanDto } from './dto/plans.dtos';

@Injectable()
export class PlanService {
  constructor(
    @InjectModel(Plan.name) private planModel: Model<PlanDocument>,
  ) {}

  async createPlan(dto: CreatePlanDto) {
    const plan = new this.planModel(dto);
    return plan.save();
  }

  async getPlans() {
    return this.planModel.find().exec();
  }

  async getPlanById(id: string) {
    const plan = await this.planModel.findById(id).exec();
    if (!plan) throw new NotFoundException('Plan not found');
    return plan;
  }

  async updatePlan(id: string, dto: UpdatePlanDto) {
    const plan = await this.planModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!plan) throw new NotFoundException('Plan not found');
    return plan;
  }

  async deletePlan(id: string) {
    const plan = await this.planModel.findByIdAndDelete(id).exec();
    if (!plan) throw new NotFoundException('Plan not found');
    return { message: 'Plan deleted successfully' };
  }
}
