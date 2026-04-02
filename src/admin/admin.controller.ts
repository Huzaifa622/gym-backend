import { Controller, Post, Get, Body, UseGuards, HttpCode, HttpStatus, Param, Put, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CreateTrainerDto, CreateTraineeDto, CreatePlanDto, AssignTrainerDto } from './dto/admin.dtos';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../schemas/user.schema';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('api/admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) { }

  @Post('create-trainer')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Admin creates a new trainer account' })
  async createTrainer(@Body() dto: CreateTrainerDto) {
    return this.adminService.createTrainer(dto);
  }

  @Post('create-trainee')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Admin creates a new trainee account' })
  async createTrainee(@Body() dto: CreateTraineeDto) {
    return this.adminService.createTrainee(dto);
  }

  @Get('trainers')
  @ApiOperation({ summary: 'Get all trainers' })
  async getTrainers() {
    return this.adminService.getTrainers();
  }

  @Get('trainees')
  @ApiOperation({ summary: 'Get all trainees' })
  async getTrainees() {
    return this.adminService.getTrainees();
  }

  @Post('plans')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new subscription plan' })
  async createPlan(@Body() dto: CreatePlanDto) {
    return this.adminService.createPlan(dto);
  }

  @Get('plans')
  @ApiOperation({ summary: 'Get all subscription plans' })
  async getPlans() {
    return this.adminService.getPlans();
  }

  @Get('payments')
  @ApiOperation({ summary: 'Get system billing payments' })
  async getPayments() {
    return this.adminService.getPayments();
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get overall dashboard statistics' })
  async getStats() {
    return this.adminService.getStats();
  }

  @Get('finance')
  @ApiOperation({ summary: 'Get detailed finance reports and transactions' })
  async getFinance() {
    return this.adminService.getFinance();
  }

  @Put('assign-trainer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Assign trainee to trainer with trainer fees' })
  async assignTrainer(@Body() dto: AssignTrainerDto) {
    return this.adminService.assignTrainer(dto);
  }

  @Get('classes')
  @ApiOperation({ summary: 'Get all classes (admin read-only)' })
  async getClasses() {
    return this.adminService.getClasses();
  }
}
