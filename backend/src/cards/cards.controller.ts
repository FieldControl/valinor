import { Controller, Post, Body } from '@nestjs/common';
import { CardsService } from './cards.service';
import { Patch, Param } from '@nestjs/common';
import { Delete } from '@nestjs/common';

@Controller('cards')
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Post()
  create(
    @Body('title') title: string,
    @Body('description') description: string,
    @Body('columnId') columnId: number,
  ) {
    return this.cardsService.create(title, description, columnId);
  }

  @Patch(':id/move')
  move(@Param('id') id: string, @Body('columnId') columnId: number) {
    return this.cardsService.move(Number(id), columnId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cardsService.remove(Number(id));
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body('title') title: string,
    @Body('description') description: string,
  ) {
    return this.cardsService.update(Number(id), title, description);
  }
}
