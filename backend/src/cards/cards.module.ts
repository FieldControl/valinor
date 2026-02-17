import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CardEntity } from '../entities/card.entity';
import { ColumnEntity } from '../entities/column.entity';
import { CardsService } from './cards.service';
import { CardsController } from './cards.controller';
import { KanbanGatewayModule } from '../kanban-gateway.module';

/**
 * Módulo de Cartões
 * Encapsula o controller, serviço e repositório de cartões
 */
@Module({
  imports: [TypeOrmModule.forFeature([CardEntity, ColumnEntity]), KanbanGatewayModule],
  controllers: [CardsController],
  providers: [CardsService],
  exports: [CardsService],
})
export class CardsModule {}
