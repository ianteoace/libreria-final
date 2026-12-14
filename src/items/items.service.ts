import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import { Item, ItemDocument } from './schemas/item.schema';
import { CreateItemDto } from './dto/create-item.dto';

@Injectable()
export class ItemsService {
  constructor(
    @InjectModel(Item.name)
    private readonly itemModel: Model<ItemDocument>,
    private readonly config: ConfigService,
  ) {}

  async create(dto: CreateItemDto) {
    return this.itemModel.create(dto);
  }

  async findAll() {
    const items = await this.itemModel.find().exec();

    return {
      title: this.config.getOrThrow<string>('CATALOG_TITLE'),
      items,
    };
  }
}