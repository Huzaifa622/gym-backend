import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Inventory, InventoryDocument } from '../schemas/inventory.schema';
import { CreateInventoryDto, UpdateInventoryDto } from './dto/inventory.dtos';

@Injectable()
export class InventoryService {
  constructor(
    @InjectModel(Inventory.name) private inventoryModel: Model<InventoryDocument>,
  ) {}

  async create(dto: CreateInventoryDto): Promise<Inventory> {
    const createdItem = new this.inventoryModel(dto);
    return createdItem.save();
  }

  async findAll(): Promise<Inventory[]> {
    return this.inventoryModel.find().exec();
  }

  async findOne(id: string): Promise<Inventory> {
    const item = await this.inventoryModel.findById(id).exec();
    if (!item) {
      throw new NotFoundException(`Inventory item with ID "${id}" not found`);
    }
    return item;
  }

  async update(id: string, dto: UpdateInventoryDto): Promise<Inventory> {
    const updatedItem = await this.inventoryModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();
    if (!updatedItem) {
      throw new NotFoundException(`Inventory item with ID "${id}" not found`);
    }
    return updatedItem;
  }

  async remove(id: string): Promise<{ message: string }> {
    const result = await this.inventoryModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Inventory item with ID "${id}" not found`);
    }
    return { message: 'Inventory item deleted successfully' };
  }
}
