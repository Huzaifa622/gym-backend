import { Controller, Get, Put, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TraineeService } from './trainee.service';
import { UpdateTraineeDto } from './dto/update-trainee.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../schemas/user.schema';
import { ObjectIdPipe } from '../common/pipes/object-id.pipe';
import { Types } from 'mongoose';

@ApiTags('Trainee')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.TRAINEE)
@Controller('api/trainee')
export class TraineeController {
  constructor(private readonly traineeService: TraineeService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get trainee profile' })
  async getProfile(@CurrentUser() user: any) {
    return this.traineeService.getProfile(user.userId);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update trainee profile' })
  async updateProfile(@CurrentUser() user: any, @Body() dto: UpdateTraineeDto) {
    return this.traineeService.updateProfile(user.userId, dto);
  }

  @Get('plan')
  @ApiOperation({ summary: 'Get current subscription plan details' })
  async getPlan(@CurrentUser() user: any) {
    return this.traineeService.getPlan(user.userId);
  }

  @Get('classes')
  @ApiOperation({ summary: 'Get actively enrolled classes' })
  async getClasses(@CurrentUser() user: any) {
    return this.traineeService.getClasses(user.userId);
  }

  @Post('classes/:id/enroll')
  @ApiOperation({ summary: 'Enroll into a class' })
  async enrollClass(@CurrentUser() user: any, @Param('id', ObjectIdPipe) id: Types.ObjectId) {
    return this.traineeService.enrollInClass(user.userId, id.toString());
  }

  @Delete('classes/:id/unenroll')
  @ApiOperation({ summary: 'Unenroll from a class' })
  async unenrollClass(@CurrentUser() user: any, @Param('id', ObjectIdPipe) id: Types.ObjectId) {
    return this.traineeService.unenrollFromClass(user.userId, id.toString());
  }

  @Get('payments')
  @ApiOperation({ summary: 'Get billing payment history' })
  async getPayments(@CurrentUser() user: any) {
    return this.traineeService.getPayments(user.userId);
  }
}
