import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ColumnEntity } from '../entities/column.entity';
import { BoardEntity } from '../entities/board.entity';
import { ColumnsService } from './columns.service';
import { ColumnsController } from './columns.controller';
import { KanbanGatewayModule } from '../kanban-gateway.module';

/**
 * Módulo de Colunas
 * Encapsula o controller, serviço e repositório de colunas
 */
@Module({
  imports: [TypeOrmModule.forFeature([ColumnEntity, BoardEntity]), KanbanGatewayModule],
  controllers: [ColumnsController],
  providers: [ColumnsService],
  exports: [ColumnsService],
})
export class ColumnsModule {}
