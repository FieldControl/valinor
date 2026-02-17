import { Module } from '@nestjs/common';
import { KanbanGateway } from './kanban.gateway';

/**
 * Módulo do Gateway WebSocket
 * Encapsula o gateway do Kanban e o torna disponível para outros módulos
 */
@Module({
  providers: [KanbanGateway],
  exports: [KanbanGateway],
})
export class KanbanGatewayModule {}
