import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BoardEntity } from '../entities/board.entity';
import { ColumnEntity } from '../entities/column.entity';
import { CardEntity } from '../entities/card.entity';

/**
 * Módulo de configuração do banco de dados
 * Configura a conexão TypeORM com SQLite em memória para desenvolvimento
 * Importa todas as entidades do projeto
 */
@Module({
  imports: [
    TypeOrmModule.forRoot({
      // Tipo de banco de dados
      type: 'sqlite',
      // Usa banco em memória (ideal para desenvolvimento e testes)
      // Em produção, usar: database: process.env.DATABASE_PATH || 'database.sqlite'
      database: ':memory:',
      // Sincroniza automaticamente as entidades com o banco (apenas desenvolvimento)
      synchronize: true,
      // Exibe as queries SQL no console (útil para debug)
      logging: false,
      // Lista de entidades para sincronizar
      entities: [BoardEntity, ColumnEntity, CardEntity],
    }),
    // Registra as entidades para injeção de dependência
    TypeOrmModule.forFeature([BoardEntity, ColumnEntity, CardEntity]),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
