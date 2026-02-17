import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('Valinor Kanban API (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  /**
   * Suite de testes para o endpoint GET /
   */
  describe('Health Check', () => {
    it('/ (GET) - deve retornar status 200', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect('Hello World!');
    });
  });

  /**
   * Suite de testes para Boards
   */
  describe('Boards', () => {
    let boardId: number;

    it('POST /boards - deve criar um novo board', async () => {
      const response = await request(app.getHttpServer())
        .post('/boards')
        .send({
          title: 'Projeto Novo',
          description: 'Descrição do projeto',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('Projeto Novo');
      expect(response.body.description).toBe('Descrição do projeto');
      expect(response.body).toHaveProperty('columns');
      expect(Array.isArray(response.body.columns)).toBe(true);

      boardId = response.body.id;
    });

    it('GET /boards - deve listar todos os boards', async () => {
      const response = await request(app.getHttpServer())
        .get('/boards')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('title');
    });

    it('GET /boards/:id - deve retornar um board específico', async () => {
      const response = await request(app.getHttpServer())
        .get(`/boards/${boardId}`)
        .expect(200);

      expect(response.body.id).toBe(boardId);
      expect(response.body.title).toBe('Projeto Novo');
      expect(Array.isArray(response.body.columns)).toBe(true);
    });

    it('PATCH /boards/:id - deve atualizar um board', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/boards/${boardId}`)
        .send({
          title: 'Projeto Atualizado',
          description: 'Nova descrição',
        })
        .expect(200);

      expect(response.body.id).toBe(boardId);
      expect(response.body.title).toBe('Projeto Atualizado');
      expect(response.body.description).toBe('Nova descrição');
    });

    it('GET /boards/:id - deve retornar board com título atualizado', async () => {
      const response = await request(app.getHttpServer())
        .get(`/boards/${boardId}`)
        .expect(200);

      expect(response.body.title).toBe('Projeto Atualizado');
    });

    it('DELETE /boards/:id - deve deletar um board', async () => {
      await request(app.getHttpServer())
        .delete(`/boards/${boardId}`)
        .expect(200);
    });

    it('GET /boards/:id (após delete) - deve retornar 404', async () => {
      await request(app.getHttpServer())
        .get(`/boards/${boardId}`)
        .expect(404);
    });
  });

  /**
   * Suite de testes para Columns
   */
  describe('Columns', () => {
    let boardId: number;
    let columnId: number;

    beforeAll(async () => {
      // Criar um board para os testes de colunas
      const response = await request(app.getHttpServer())
        .post('/boards')
        .send({
          title: 'Board para Colunas',
          description: 'Teste de colunas',
        });

      boardId = response.body.id;
    });

    it('POST /boards/:boardId/columns - deve criar uma coluna', async () => {
      const response = await request(app.getHttpServer())
        .post(`/boards/${boardId}/columns`)
        .send({
          title: 'A Fazer',
          order: 1,
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('A Fazer');
      expect(response.body.boardId).toBe(boardId);
      expect(response.body).toHaveProperty('cards');
      expect(Array.isArray(response.body.cards)).toBe(true);

      columnId = response.body.id;
    });

    it('GET /boards/:boardId/columns - deve listar colunas do board', async () => {
      const response = await request(app.getHttpServer())
        .get(`/boards/${boardId}/columns`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0].boardId).toBe(boardId);
    });

    it('PATCH /boards/:boardId/columns/:id - deve atualizar uma coluna', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/boards/${boardId}/columns/${columnId}`)
        .send({
          title: 'Em Progresso',
        })
        .expect(200);

      expect(response.body.id).toBe(columnId);
      expect(response.body.title).toBe('Em Progresso');
    });

    it('DELETE /boards/:boardId/columns/:id - deve deletar uma coluna', async () => {
      // Criar uma coluna para deletar
      const createResponse = await request(app.getHttpServer())
        .post(`/boards/${boardId}/columns`)
        .send({
          title: 'Coluna para Deletar',
          order: 2,
        });

      const columnIdToDelete = createResponse.body.id;

      // Deletar
      await request(app.getHttpServer())
        .delete(`/boards/${boardId}/columns/${columnIdToDelete}`)
        .expect(200);

      // Verificar que foi deletada
      const columns = await request(app.getHttpServer())
        .get(`/boards/${boardId}/columns`)
        .expect(200);

      expect(columns.body.find((c) => c.id === columnIdToDelete)).toBeUndefined();
    });

    it('POST /boards/:boardId/columns - deve falhar se board não existe', async () => {
      const fakeBoardId = 99999;

      await request(app.getHttpServer())
        .post(`/boards/${fakeBoardId}/columns`)
        .send({
          title: 'Coluna Inválida',
          order: 1,
        })
        .expect(404);
    });
  });

  /**
   * Suite de testes para Cards
   */
  describe('Cards', () => {
    let boardId: number;
    let columnId: number;
    let cardId: number;

    beforeAll(async () => {
      // Criar um board
      const boardResponse = await request(app.getHttpServer())
        .post('/boards')
        .send({
          title: 'Board para Cards',
          description: 'Teste de cards',
        });

      boardId = boardResponse.body.id;

      // Criar uma coluna nesse board
      const columnResponse = await request(app.getHttpServer())
        .post(`/boards/${boardId}/columns`)
        .send({
          title: 'A Fazer',
          order: 1,
        });

      columnId = columnResponse.body.id;
    });

    it('POST /columns/:columnId/cards - deve criar um card', async () => {
      const response = await request(app.getHttpServer())
        .post(`/columns/${columnId}/cards`)
        .send({
          title: 'Tarefa 1',
          description: 'Descrição da tarefa',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('Tarefa 1');
      expect(response.body.description).toBe('Descrição da tarefa');
      expect(response.body.columnId).toBe(columnId);

      cardId = response.body.id;
    });

    it('GET /columns/:columnId/cards - deve listar cards da coluna', async () => {
      const response = await request(app.getHttpServer())
        .get(`/columns/${columnId}/cards`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0].columnId).toBe(columnId);
    });

    it('PATCH /columns/:columnId/cards/:id - deve atualizar um card', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/columns/${columnId}/cards/${cardId}`)
        .send({
          title: 'Tarefa Atualizada',
          description: 'Nova descrição',
        })
        .expect(200);

      expect(response.body.id).toBe(cardId);
      expect(response.body.title).toBe('Tarefa Atualizada');
      expect(response.body.description).toBe('Nova descrição');
    });

    it('PATCH /columns/:columnId/cards/:id - deve mover card para outra coluna', async () => {
      // Criar outra coluna
      const newColumnResponse = await request(app.getHttpServer())
        .post(`/boards/${boardId}/columns`)
        .send({
          title: 'Fazendo',
          order: 2,
        });

      const newColumnId = newColumnResponse.body.id;

      // Mover card para nova coluna
      const response = await request(app.getHttpServer())
        .patch(`/columns/${columnId}/cards/${cardId}`)
        .send({
          columnId: newColumnId,
        })
        .expect(200);

      expect(response.body.columnId).toBe(newColumnId);
    });

    it('DELETE /columns/:columnId/cards/:id - deve deletar um card', async () => {
      // Criar um card para deletar
      const createResponse = await request(app.getHttpServer())
        .post(`/columns/${columnId}/cards`)
        .send({
          title: 'Card para Deletar',
        });

      const cardIdToDelete = createResponse.body.id;

      // Deletar
      await request(app.getHttpServer())
        .delete(`/columns/${columnId}/cards/${cardIdToDelete}`)
        .expect(200);

      // Verificar que foi deletado
      const cards = await request(app.getHttpServer())
        .get(`/columns/${columnId}/cards`)
        .expect(200);

      expect(cards.body.find((c) => c.id === cardIdToDelete)).toBeUndefined();
    });

    it('POST /columns/:columnId/cards - deve falhar se coluna não existe', async () => {
      const fakeColumnId = 99999;

      await request(app.getHttpServer())
        .post(`/columns/${fakeColumnId}/cards`)
        .send({
          title: 'Card Inválido',
        })
        .expect(404);
    });
  });

  /**
   * Suite de testes para validação de dados
   */
  describe('Validation', () => {
    it('POST /boards - deve rejeitar title vazio', async () => {
      const response = await request(app.getHttpServer())
        .post('/boards')
        .send({
          title: '',
        })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('POST /boards - deve rejeitar propriedades inválidas', async () => {
      const response = await request(app.getHttpServer())
        .post('/boards')
        .send({
          title: 'Board Test',
          invalid_property: 'value',
        })
        .expect(400);

      expect(response.body.message).toBeDefined();
    });
  });
});
