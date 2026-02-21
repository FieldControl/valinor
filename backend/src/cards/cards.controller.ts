import { Controller, Post, Body } from '@nestjs/common';
import { CardsService } from './cards.service';
import { Patch, Param } from '@nestjs/common';
import { Delete } from '@nestjs/common';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';
import { MoveCardDto } from './dto/move-card.dto';

@Controller('cards')
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Post()
  create(@Body() createCardDto: CreateCardDto) {
    return this.cardsService.create(createCardDto);
  }

  @Patch(':id/move')
  move(@Param('id') id: string, @Body() moveCardDto: MoveCardDto) {
    return this.cardsService.move(Number(id), moveCardDto.columnId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cardsService.remove(Number(id));
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCardDto: UpdateCardDto) {
    return this.cardsService.update(Number(id), updateCardDto);
  }
}
