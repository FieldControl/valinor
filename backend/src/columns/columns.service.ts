import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ColumnEntity } from './entities/column.entity';

@Injectable()
export class ColumnsService {
  constructor(
    @InjectRepository(ColumnEntity)
    private readonly columnRepository: Repository<ColumnEntity>,
  ) {}

  async create(title: string) {
    const column = this.columnRepository.create({ title });
    return await this.columnRepository.save(column);
  }

  async findAll() {
    return await this.columnRepository.find({
      relations: ['cards'],
    });
  }
}
