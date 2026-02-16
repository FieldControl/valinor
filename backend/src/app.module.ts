import { Module, ValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { BoardsModule } from './boards/boards.module';

/**
 * Módulo principal da aplicação
 * Importa todos os módulos do projeto e configura pipes globais
 */
@Module({
  imports: [
    // Módulo de configuração do banco de dados
    DatabaseModule,
    // Módulo de boards (contém controller, service, etc)
    BoardsModule,
  ],
  controllers: [AppController],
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

