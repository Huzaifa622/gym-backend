import { Controller, Get, Post, Param, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from './dto/payments.dtos';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../schemas/user.schema';
import { ObjectIdPipe } from '../common/pipes/object-id.pipe';
import { Types } from 'mongoose';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Record a new payment' })
  async createPayment(@Body() dto: CreatePaymentDto) {
    return this.paymentService.createPayment(dto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get all payments across the system' })
  async getPayments() {
    return this.paymentService.getPayments();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.TRAINEE)
  @ApiOperation({ summary: 'Get specific payment details by ID' })
  async getPaymentById(@Param('id', ObjectIdPipe) id: Types.ObjectId) {
    return this.paymentService.getPaymentById(id.toString());
  }
}
