import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Card } from './entities/card.entity';
import { ColumnEntity } from '../columns/entities/column.entity';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';

@Injectable()
export class CardsService {
  constructor(
    @InjectRepository(Card)
    private cardRepository: Repository<Card>,

    @InjectRepository(ColumnEntity)
    private columnRepository: Repository<ColumnEntity>,
  ) {}

  async create(createCardDto: CreateCardDto) {
    const { title, description, columnId } = createCardDto;

    const column = await this.columnRepository.findOne({
      where: { id: columnId },
    });

    if (!column) {
      throw new NotFoundException('Column not found');
    }

    const card = this.cardRepository.create({
      title,
      description,
      column,
    });

    return this.cardRepository.save(card);
  }

  async move(cardId: number, columnId: number) {
    const card = await this.cardRepository.findOne({
      where: { id: cardId },
      relations: ['column'],
    });

    if (!card) {
      throw new NotFoundException('Card not found');
    }

    const newColumn = await this.columnRepository.findOne({
      where: { id: columnId },
    });

    if (!newColumn) {
      throw new NotFoundException('Column not found');
    }

    card.column = newColumn;

    return await this.cardRepository.save(card);
  }

  async remove(id: number) {
    const card = await this.cardRepository.findOne({
      where: { id },
    });

    if (!card) {
      throw new NotFoundException('Card not found');
    }

    await this.cardRepository.remove(card);

    return { message: 'Card deleted successfully' };
  }

  async update(id: number, updateCardDto: UpdateCardDto) {
    const card = await this.cardRepository.findOne({
      where: { id },
    });

    if (!card) {
      throw new NotFoundException('Card not found');
    }

    Object.assign(card, updateCardDto);

    return this.cardRepository.save(card);
  }
}
