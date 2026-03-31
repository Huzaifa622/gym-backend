import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ClassService } from './class.service';
import { CreateClassDto, UpdateClassDto } from './dto/classes.dtos';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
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
  @Roles(UserRole.ADMIN, UserRole.TRAINER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new class' })
  async createClass(@Body() dto: CreateClassDto) {
    return this.classService.createClass(dto);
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
  @Roles(UserRole.ADMIN, UserRole.TRAINER)
  @ApiOperation({ summary: 'Update class details' })
  async updateClass(
    @Param('id', ObjectIdPipe) id: Types.ObjectId,
    @Body() dto: UpdateClassDto,
  ) {
    return this.classService.updateClass(id.toString(), dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete class' })
  async deleteClass(@Param('id', ObjectIdPipe) id: Types.ObjectId) {
    return this.classService.deleteClass(id.toString());
  }

  @Get(':id/enrollments')
  @Roles(UserRole.ADMIN, UserRole.TRAINER)
  @ApiOperation({ summary: 'Get enrollments for a specific class' })
  async getClassEnrollments(@Param('id', ObjectIdPipe) id: Types.ObjectId) {
    return this.classService.getClassEnrollments(id.toString());
  }
}
