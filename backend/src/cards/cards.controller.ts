import { Controller, Post, Body } from '@nestjs/common';
import { CardsService } from './cards.service';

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
}
