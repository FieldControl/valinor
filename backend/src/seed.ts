/**
 * Script para popular o banco de dados com dados iniciais
 * Uso: ts-node src/seed.ts
 * Ou: npm run seed
 */

import 'dotenv/config';
import { DataSource } from 'typeorm';
import { BoardEntity } from './entities/board.entity';
import { ColumnEntity } from './entities/column.entity';
import { CardEntity } from './entities/card.entity';

async function seed() {
  const dataSource = new DataSource({
    type: 'sqlite',
    database: process.env.DATABASE_PATH || './database.sqlite',
    synchronize: true,
    logging: false,
    entities: [BoardEntity, ColumnEntity, CardEntity],
  });

  try {
    // Conectar ao banco
    await dataSource.initialize();
    console.log('✅ Conexão com banco de dados estabelecida');

    // Limpar dados existentes
    await dataSource.dropDatabase();
    await dataSource.synchronize();
    console.log('✅ Banco de dados limpo e sincronizado');

    // Criar boards
    const board1 = dataSource.getRepository(BoardEntity).create({
      title: 'Projeto Valinor Kanban',
      description:
        'Aplicação de kanban board desenvolvida com NestJS e Angular',
    });

    const board2 = dataSource.getRepository(BoardEntity).create({
      title: 'Website Redesign 2026',
      description: 'Redesign completo do website corporativo',
    });

    const board3 = dataSource.getRepository(BoardEntity).create({
      title: 'Mobile App',
      description: 'Desenvolvimento do aplicativo mobile',
    });

    const savedBoards = await dataSource
      .getRepository(BoardEntity)
      .save([board1, board2, board3]);

    console.log(`✅ ${savedBoards.length} boards criados`);

    // Criar colunas para o primeiro board
    const column1 = dataSource.getRepository(ColumnEntity).create({
      title: 'Backlog',
      board: savedBoards[0],
    });

    const column2 = dataSource.getRepository(ColumnEntity).create({
      title: 'Em Desenvolvimento',
      board: savedBoards[0],
    });

    const column3 = dataSource.getRepository(ColumnEntity).create({
      title: 'Em Testes',
      board: savedBoards[0],
    });

    const column4 = dataSource.getRepository(ColumnEntity).create({
      title: 'Pronto para Deploy',
      board: savedBoards[0],
    });

    const savedColumns = await dataSource
      .getRepository(ColumnEntity)
      .save([column1, column2, column3, column4]);

    console.log(`✅ ${savedColumns.length} colunas criadas`);

    // Criar cards
    const cards = [
      {
        title: 'Configurar CORS',
        description: 'Permitir requisições do frontend',
        column: savedColumns[0],
      },
      {
        title: 'Implementar testes backend',
        description: 'Criar testes E2E e unitários',
        column: savedColumns[0],
      },
      {
        title: 'Configurar environment variables',
        description: 'Dev e produção',
        column: savedColumns[1],
      },
      {
        title: 'Implementar Cypress E2E',
        description: 'Testes do frontend',
        column: savedColumns[1],
      },
      {
        title: 'Melhorar persistência do banco',
        description: 'SQLite com arquivo',
        column: savedColumns[2],
      },
      {
        title: 'Documentação final',
        description: 'README e guias completos',
        column: savedColumns[3],
      },
    ];

    const createdCards = dataSource.getRepository(CardEntity).create(cards);
    const savedCards = await dataSource
      .getRepository(CardEntity)
      .save(createdCards);

    console.log(`✅ ${savedCards.length} cards criados`);

    // Criar colunas para segundo board
    const column5 = dataSource.getRepository(ColumnEntity).create({
      title: 'To Do',
      board: savedBoards[1],
    });

    const column6 = dataSource.getRepository(ColumnEntity).create({
      title: 'In Progress',
      board: savedBoards[1],
    });

    const column7 = dataSource.getRepository(ColumnEntity).create({
      title: 'Review',
      board: savedBoards[1],
    });

    const column8 = dataSource.getRepository(ColumnEntity).create({
      title: 'Done',
      board: savedBoards[1],
    });

    await dataSource
      .getRepository(ColumnEntity)
      .save([column5, column6, column7, column8]);

    console.log('✅ Colunas do segundo board criadas');

    console.log('\n🎉 Seed concluído com sucesso!');
    console.log(`📊 Total: 3 boards, 8 colunas, 6 cards criados`);
  } catch (error) {
    console.error('❌ Erro ao fazer seed:', error);
  } finally {
    await dataSource.destroy();
  }
}

// Executar seed
seed().catch(console.error);
