import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ColumnEntity } from './entities/column.entity';
import { UpdateColumnDto } from './dto/update-column.dto';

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

  async update(id: number, updateColumnDto: UpdateColumnDto) {
    const column = await this.columnRepository.findOne({
      where: { id },
    });

    if (!column) {
      throw new NotFoundException('Column not found');
    }

    Object.assign(column, updateColumnDto);

    return this.columnRepository.save(column);
  }

  async remove(id: number) {
    const column = await this.columnRepository.findOne({
      where: { id },
    });

    if (!column) {
      throw new NotFoundException('Column not found');
    }

    await this.columnRepository.remove(column);

    return { message: 'Column deleted successfully' };
  }
}
