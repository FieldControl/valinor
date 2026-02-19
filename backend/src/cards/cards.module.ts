import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';
import { Card } from './entities/card.entity';
import { ColumnEntity } from '../columns/entities/column.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Card, ColumnEntity])],
  controllers: [CardsController],
  providers: [CardsService],
})
export class CardsModule {}
