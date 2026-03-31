import { Controller, Get, Put, Post, Body, UseGuards, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { TrainerService } from './trainer.service';
import { UpdateTrainerDto } from './dto/update-trainer.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UserRole } from '../schemas/user.schema';

@ApiTags('Trainer')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.TRAINER)
@Controller('api/trainer')
export class TrainerController {
  constructor(private readonly trainerService: TrainerService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get trainer profile' })
  async getProfile(@CurrentUser() user: any) {
    return this.trainerService.getProfile(user.userId);
  }

  @Put('profile')
  @ApiOperation({ summary: 'Update trainer profile metrics' })
  async updateProfile(@CurrentUser() user: any, @Body() dto: UpdateTrainerDto) {
    return this.trainerService.updateProfile(user.userId, dto);
  }

  @Post('profile/picture')
  @ApiOperation({ summary: 'Upload profile picture to Cloudinary' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async uploadPicture(@CurrentUser() user: any, @UploadedFile() file: Express.Multer.File) {
    return this.trainerService.uploadProfilePicture(user.userId, file);
  }

  @Get('classes')
  @ApiOperation({ summary: 'Get assigned classes' })
  async getClasses(@CurrentUser() user: any) {
    return this.trainerService.getClasses(user.userId);
  }

  @Get('trainees')
  @ApiOperation({ summary: 'Get supervised trainees' })
  async getTrainees(@CurrentUser() user: any) {
    return this.trainerService.getTrainees(user.userId);
  }

  @Get('schedule')
  @ApiOperation({ summary: 'Get availability schedule' })
  async getSchedule(@CurrentUser() user: any) {
    return this.trainerService.getSchedule(user.userId);
  }
}
