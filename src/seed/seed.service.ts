import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { ConfigService } from '@nestjs/config';
import { User, UserDocument, UserRole } from '../schemas/user.schema';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private configService: ConfigService,
  ) {}

  async onApplicationBootstrap() {
    await this.seedAdmin();
  }

  private async seedAdmin() {
    const adminEmail = this.configService.get<string>('ADMIN_EMAIL');
    const adminPassword = this.configService.get<string>('ADMIN_PASSWORD');
    const adminName = this.configService.get<string>('ADMIN_NAME') || 'Super Admin';

    const adminExists = await this.userModel.findOne({ role: UserRole.ADMIN });

    if (!adminExists) {
      console.log('Seeding default admin user...');
      const hashedPassword = await bcrypt.hash(adminPassword as string, 10);
      
      const adminUser = new this.userModel({
        userId: uuidv4(),
        email: adminEmail,
        name: adminName,
        password: hashedPassword,
        role: UserRole.ADMIN,
        isVerified: true,
      });

      await adminUser.save();
      console.log('Admin user seeded successfully.');
    } else {
      console.log('Admin user already exists. Skipping seed.');
    }
  }
}
