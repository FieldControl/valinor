import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BoardEntity } from '../entities/board.entity';
import { BoardsService } from './boards.service';
import { BoardsController } from './boards.controller';
import { KanbanGatewayModule } from '../kanban-gateway.module';

/**
 * Módulo de Boards
 * Encapsula o controller, serviço e repositório de boards
 * Segue a arquitetura modular do NestJS
 */
@Module({
  // Importa o repositório de BoardEntity para injeção de dependência
  imports: [TypeOrmModule.forFeature([BoardEntity]), KanbanGatewayModule],
  // Controllers que lidam com as requisições HTTP
  controllers: [BoardsController],
  // Provedores (serviços) do módulo
  providers: [BoardsService],
  // Exporta o serviço para que outros módulos possam usá-lo
  exports: [BoardsService],
})
export class BoardsModule {}
