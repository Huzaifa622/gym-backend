import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PlanService } from './plan.service';
import { CreatePlanDto, UpdatePlanDto } from './dto/plans.dtos';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../schemas/user.schema';
import { ObjectIdPipe } from '../common/pipes/object-id.pipe';
import { Types } from 'mongoose';

@ApiTags('Plans')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/plans')
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new subscription plan' })
  async createPlan(@Body() dto: CreatePlanDto) {
    return this.planService.createPlan(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all subscription plans' })
  async getPlans() {
    return this.planService.getPlans();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get plan details by ID' })
  async getPlanById(@Param('id', ObjectIdPipe) id: Types.ObjectId) {
    return this.planService.getPlanById(id.toString());
  }

  @Put(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update plan details' })
  async updatePlan(
    @Param('id', ObjectIdPipe) id: Types.ObjectId,
    @Body() dto: UpdatePlanDto,
  ) {
    return this.planService.updatePlan(id.toString(), dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete a subscription plan' })
  async deletePlan(@Param('id', ObjectIdPipe) id: Types.ObjectId) {
    return this.planService.deletePlan(id.toString());
  }
}
