import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { BoardsModule } from './boards/boards.module';
import { ColumnsModule } from './columns/columns.module';
import { CardsModule } from './cards/cards.module';
import { KanbanGatewayModule } from './kanban-gateway.module';
import { HealthController } from './health.controller';

/**
 * Módulo principal da aplicação
 * Importa todos os módulos do projeto e configura pipes globais
 */
@Module({
  imports: [
    // Módulo de configuração do banco de dados
    DatabaseModule,
    // Módulo do Gateway WebSocket
    KanbanGatewayModule,
    // Módulos de funcionalidades do Kanban
    BoardsModule,
    ColumnsModule,
    CardsModule,
  ],
  controllers: [AppController, HealthController],
  providers: [
    AppService,
    // Pipe global para validação automática de DTOs
    // Valida todos os dados de entrada contra os decorators dos DTOs
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true, // Remove propriedades não definidas
        forbidNonWhitelisted: true, // Rejeita propriedades não definidas
        transform: true, // Transforma tipos automaticamente
      }),
    },
  ],
})
export class AppModule {}
