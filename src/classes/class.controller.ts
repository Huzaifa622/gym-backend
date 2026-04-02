import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ClassService } from './class.service';
import { CreateClassDto, UpdateClassDto } from './dto/classes.dtos';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../schemas/user.schema';
import { ObjectIdPipe } from '../common/pipes/object-id.pipe';
import { Types } from 'mongoose';

@ApiTags('Classes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/classes')
export class ClassController {
  constructor(private readonly classService: ClassService) {}

  @Post()
  @Roles(UserRole.TRAINER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new class (trainers only)' })
  async createClass(@Body() dto: CreateClassDto, @CurrentUser() user: any) {
    return this.classService.createClass(dto, user.userId);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.TRAINER, UserRole.TRAINEE)
  @ApiOperation({ summary: 'Get all classes' })
  async getClasses() {
    return this.classService.getClasses();
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.TRAINER, UserRole.TRAINEE)
  @ApiOperation({ summary: 'Get class by ID' })
  async getClassById(@Param('id', ObjectIdPipe) id: Types.ObjectId) {
    return this.classService.getClassById(id.toString());
  }

  @Put(':id')
  @Roles(UserRole.TRAINER)
  @ApiOperation({ summary: 'Update class details (trainers only)' })
  async updateClass(
    @Param('id', ObjectIdPipe) id: Types.ObjectId,
    @Body() dto: UpdateClassDto,
    @CurrentUser() user: any,
  ) {
    return this.classService.updateClass(id.toString(), dto, user.userId);
  }

  @Delete(':id')
  @Roles(UserRole.TRAINER)
  @ApiOperation({ summary: 'Delete class (trainers only)' })
  async deleteClass(@Param('id', ObjectIdPipe) id: Types.ObjectId, @CurrentUser() user: any) {
    return this.classService.deleteClass(id.toString(), user.userId);
  }

  @Get(':id/enrollments')
  @Roles(UserRole.ADMIN, UserRole.TRAINER)
  @ApiOperation({ summary: 'Get enrollments for a specific class' })
  async getClassEnrollments(@Param('id', ObjectIdPipe) id: Types.ObjectId) {
    return this.classService.getClassEnrollments(id.toString());
  }
}
