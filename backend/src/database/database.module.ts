import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BoardEntity } from '../entities/board.entity';
import { ColumnEntity } from '../entities/column.entity';
import { CardEntity } from '../entities/card.entity';

/**
 * Módulo de configuração do banco de dados
 * Configura a conexão TypeORM com SQLite persistente
 * Importa todas as entidades do projeto
 *
 * Configuração:
 * - Development: SQLite com arquivo persistente (database.sqlite)
 * - Production: SQLite com arquivo em diretório seguro
 * - Teste: Banco em memória (para testes isolados)
 */
@Module({
  imports: [
    TypeOrmModule.forRoot({
      // Tipo de banco de dados
      type: 'sqlite',

      // Banco de dados persistente (arquivo)
      // Em teste: usar ':memory:' para banco isolado
      // Em dev: usar arquivo local 'database.sqlite'
      // Em prod: usar caminho configurado via variável de ambiente
      database:
        process.env.NODE_ENV === 'test'
          ? ':memory:'
          : process.env.DATABASE_PATH || './database.sqlite',

      // Sincroniza automaticamente as entidades com o banco
      // Apenas para desenvolvimento!
      // Em produção, usar migrations
      synchronize: process.env.DATABASE_SYNCHRONIZE !== 'false',

      // Exibe as queries SQL no console (útil para debug)
      logging: process.env.DATABASE_LOGGING === 'true',

      // Lista de entidades para sincronizar
      entities: [BoardEntity, ColumnEntity, CardEntity],
    }),

    // Registra as entidades para injeção de dependência
    TypeOrmModule.forFeature([BoardEntity, ColumnEntity, CardEntity]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
