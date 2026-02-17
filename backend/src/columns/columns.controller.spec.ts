import { Test, TestingModule } from '@nestjs/testing';
import { ColumnsController } from './columns.controller';
import { ColumnsService } from './columns.service';
import { ColumnEntity } from '../entities/column.entity';
import { CreateColumnDto, UpdateColumnDto } from '../dto/column.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

/**
 * Testes E2E do ColumnsController
 * Testa os endpoints da API de colunas
 */
describe('ColumnsController', () => {
  let controller: ColumnsController;
  let service: jest.Mocked<ColumnsService>;

  // Mock de uma coluna para testes
  const mockColumn: ColumnEntity = {
    id: 'col-1',
    title: 'To Do',
    order: 0,
    boardId: 'board-1',
    board: null,
    cards: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ColumnsController],
      providers: [
        {
          provide: ColumnsService,
          useValue: {
            create: jest.fn(),
            findByBoard: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<ColumnsController>(ColumnsController);
    service = module.get(ColumnsService) as jest.Mocked<ColumnsService>;
  });

  describe('ColumnsController - Instância', () => {
    it('deve estar definido', () => {
      expect(controller).toBeDefined();
    });
  });

  /**
   * Testes para POST /boards/:boardId/columns (create)
   */
  describe('POST /boards/:boardId/columns - create', () => {
    it('deve criar uma nova coluna com sucesso', async () => {
      // Arrange
      const createColumnDto: CreateColumnDto = {
        title: 'In Progress',
        order: 1,
      };

      // Setup do mock
      service.create.mockResolvedValue(mockColumn);

      // Act
      const result = await controller.create('board-1', createColumnDto);

      // Assert
      expect(result).toEqual(mockColumn);
      expect(service.create).toHaveBeenCalledWith('board-1', createColumnDto);
    });

    it('deve retornar erro ao criar coluna em board inexistente', async () => {
      // Arrange
      const createColumnDto: CreateColumnDto = {
        title: 'In Progress',
      };

      // Setup do mock
      service.create.mockRejectedValue(
        new NotFoundException('Board não encontrado'),
      );

      // Act & Assert
      await expect(
        controller.create('board-inexistente', createColumnDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('deve retornar erro ao criar coluna com título vazio', async () => {
      // Arrange
      const createColumnDto: CreateColumnDto = {
        title: '   ',
      };

      // Setup do mock
      service.create.mockRejectedValue(
        new BadRequestException('Título da coluna é obrigatório'),
      );

      // Act & Assert
      await expect(
        controller.create('board-1', createColumnDto),
      ).rejects.toThrow(BadRequestException);
    });
  });

  /**
   * Testes para GET /boards/:boardId/columns (findByBoard)
   */
  describe('GET /boards/:boardId/columns - findByBoard', () => {
    it('deve retornar lista de colunas do board', async () => {
      // Arrange
      const mockColumns = [
        mockColumn,
        { ...mockColumn, id: 'col-2', title: 'In Progress', order: 1 },
        { ...mockColumn, id: 'col-3', title: 'Done', order: 2 },
      ];

      // Setup do mock
      service.findByBoard.mockResolvedValue(mockColumns);

      // Act
      const result = await controller.findByBoard('board-1');

      // Assert
      expect(result).toEqual(mockColumns);
      expect(result.length).toBe(3);
      expect(service.findByBoard).toHaveBeenCalledWith('board-1');
    });

    it('deve retornar array vazio quando board não tem colunas', async () => {
      // Setup do mock
      service.findByBoard.mockResolvedValue([]);

      // Act
      const result = await controller.findByBoard('board-1');

      // Assert
      expect(result).toEqual([]);
    });

    it('deve retornar erro ao buscar colunas de board inexistente', async () => {
      // Setup do mock
      service.findByBoard.mockRejectedValue(
        new NotFoundException('Board não encontrado'),
      );

      // Act & Assert
      await expect(
        controller.findByBoard('board-inexistente'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  /**
   * Testes para GET /columns/:id (findOne)
   */
  describe('GET /columns/:id - findOne', () => {
    it('deve retornar uma coluna específica', async () => {
      // Setup do mock
      service.findOne.mockResolvedValue(mockColumn);

      // Act
      const result = await controller.findOne('board-1', 'col-1');

      // Assert
      expect(result).toEqual(mockColumn);
      expect(service.findOne).toHaveBeenCalledWith('col-1');
    });

    it('deve retornar erro ao buscar coluna inexistente', async () => {
      // Setup do mock
      service.findOne.mockRejectedValue(
        new NotFoundException('Coluna não encontrada'),
      );

      // Act & Assert
      await expect(controller.findOne('board-1', 'col-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  /**
   * Testes para PATCH /columns/:id (update)
   */
  describe('PATCH /columns/:id - update', () => {
    it('deve atualizar uma coluna com sucesso', async () => {
      // Arrange
      const updateColumnDto: UpdateColumnDto = {
        title: 'Em Progresso',
        order: 2,
      };

      const updatedColumn = { ...mockColumn, ...updateColumnDto };

      // Setup do mock
      service.update.mockResolvedValue(updatedColumn);

      // Act
      const result = await controller.update('board-1', 'col-1', updateColumnDto);

      // Assert
      expect(result.title).toBe('Em Progresso');
      expect(result.order).toBe(2);
      expect(service.update).toHaveBeenCalledWith('col-1', updateColumnDto);
    });

    it('deve atualizar apenas o título da coluna', async () => {
      // Arrange
      const updateColumnDto: UpdateColumnDto = {
        title: 'Bloqueado',
      };

      const updatedColumn = { ...mockColumn, title: 'Bloqueado' };

      // Setup do mock
      service.update.mockResolvedValue(updatedColumn);

      // Act
      const result = await controller.update('board-1', 'col-1', updateColumnDto);

      // Assert
      expect(result.title).toBe('Bloqueado');
      expect(service.update).toHaveBeenCalledWith('col-1', updateColumnDto);
    });

    it('deve retornar erro ao atualizar coluna inexistente', async () => {
      // Arrange
      const updateColumnDto: UpdateColumnDto = {
        title: 'Novo Título',
      };

      // Setup do mock
      service.update.mockRejectedValue(
        new NotFoundException('Coluna não encontrada'),
      );

      // Act & Assert
      await expect(
        controller.update('board-1', 'col-inexistente', updateColumnDto),
      ).rejects.toThrow(NotFoundException);
    });
  });

  /**
   * Testes para DELETE /columns/:id (delete)
   */
  describe('DELETE /columns/:id - delete', () => {
    it('deve deletar uma coluna com sucesso', async () => {
      // Setup do mock
      service.delete.mockResolvedValue({
        message: 'Coluna deletada com sucesso',
      });

      // Act
      const result = await controller.delete('board-1', 'col-1');

      // Assert
      expect(result.message).toContain('deletada');
      expect(service.delete).toHaveBeenCalledWith('col-1');
    });

    it('deve retornar erro ao deletar coluna inexistente', async () => {
      // Setup do mock
      service.delete.mockRejectedValue(
        new NotFoundException('Coluna não encontrada'),
      );

      // Act & Assert
      await expect(controller.delete('board-1', 'col-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
