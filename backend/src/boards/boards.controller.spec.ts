import { Test, TestingModule } from '@nestjs/testing';
import { BoardsController } from './boards.controller';
import { BoardsService } from './boards.service';
import { BoardEntity } from '../entities/board.entity';
import { CreateBoardDto, UpdateBoardDto } from '../dto/board.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

/**
 * Testes E2E do BoardsController
 * Testa os endpoints da API de boards
 */
describe('BoardsController', () => {
  let controller: BoardsController;
  let service: jest.Mocked<BoardsService>;

  // Mock de um board para testes
  const mockBoard: BoardEntity = {
    id: '1',
    title: 'Meu Board de Teste',
    description: 'Uma descrição de teste',
    columns: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    // Criar módulo de teste com mock do serviço
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BoardsController],
      providers: [
        {
          provide: BoardsService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    // Obter instâncias do controller e serviço
    controller = module.get<BoardsController>(BoardsController);
    service = module.get(BoardsService) as jest.Mocked<BoardsService>;
  });

  /**
   * Testa se o controller está definido
   */
  describe('BoardsController - Instância', () => {
    it('deve estar definido', () => {
      expect(controller).toBeDefined();
    });
  });

  /**
   * Testes para POST /boards (create)
   */
  describe('POST /boards - create', () => {
    it('deve criar um novo board com sucesso', async () => {
      // Arrange
      const createBoardDto: CreateBoardDto = {
        title: 'Novo Board',
        description: 'Uma descrição',
      };

      // Setup do mock
      service.create.mockResolvedValue(mockBoard);

      // Act
      const result = await controller.create(createBoardDto);

      // Assert
      expect(result).toEqual(mockBoard);
      expect(service.create).toHaveBeenCalledWith(createBoardDto);
    });

    it('deve retornar erro ao criar board com título vazio', async () => {
      // Arrange
      const createBoardDto: CreateBoardDto = {
        title: '',
      };

      // Setup do mock para lançar exceção
      service.create.mockRejectedValue(
        new BadRequestException('O título do board é obrigatório'),
      );

      // Act & Assert
      await expect(controller.create(createBoardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  /**
   * Testes para GET /boards (findAll)
   */
  describe('GET /boards - findAll', () => {
    it('deve retornar lista de todos os boards', async () => {
      // Arrange
      const mockBoards = [mockBoard, { ...mockBoard, id: '2', title: 'Board 2' }];

      // Setup do mock
      service.findAll.mockResolvedValue(mockBoards);

      // Act
      const result = await controller.findAll();

      // Assert
      expect(result).toEqual(mockBoards);
      expect(result.length).toBe(2);
      expect(service.findAll).toHaveBeenCalled();
    });

    it('deve retornar array vazio quando não há boards', async () => {
      // Setup do mock
      service.findAll.mockResolvedValue([]);

      // Act
      const result = await controller.findAll();

      // Assert
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });
  });

  /**
   * Testes para GET /boards/:id (findOne)
   */
  describe('GET /boards/:id - findOne', () => {
    it('deve retornar um board específico pelo ID', async () => {
      // Setup do mock
      service.findOne.mockResolvedValue(mockBoard);

      // Act
      const result = await controller.findOne('1');

      // Assert
      expect(result).toEqual(mockBoard);
      expect(service.findOne).toHaveBeenCalledWith('1');
    });

    it('deve retornar erro ao buscar board inexistente', async () => {
      // Setup do mock
      service.findOne.mockRejectedValue(
        new NotFoundException('Board não encontrado'),
      );

      // Act & Assert
      await expect(controller.findOne('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  /**
   * Testes para PATCH /boards/:id (update)
   */
  describe('PATCH /boards/:id - update', () => {
    it('deve atualizar um board com sucesso', async () => {
      // Arrange
      const updateBoardDto: UpdateBoardDto = {
        title: 'Título Atualizado',
        description: 'Descrição Atualizada',
      };

      const updatedBoard = { ...mockBoard, ...updateBoardDto };

      // Setup do mock
      service.update.mockResolvedValue(updatedBoard);

      // Act
      const result = await controller.update('1', updateBoardDto);

      // Assert
      expect(result.title).toBe('Título Atualizado');
      expect(result.description).toBe('Descrição Atualizada');
      expect(service.update).toHaveBeenCalledWith('1', updateBoardDto);
    });

    it('deve retornar erro ao atualizar board inexistente', async () => {
      // Arrange
      const updateBoardDto: UpdateBoardDto = {
        title: 'Novo Título',
      };

      // Setup do mock
      service.update.mockRejectedValue(
        new NotFoundException('Board não encontrado'),
      );

      // Act & Assert
      await expect(controller.update('id-inexistente', updateBoardDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('deve retornar erro ao tentar atualizar com título vazio', async () => {
      // Arrange
      const updateBoardDto: UpdateBoardDto = {
        title: '   ',
      };

      // Setup do mock
      service.update.mockRejectedValue(
        new BadRequestException('Título não pode ser vazio'),
      );

      // Act & Assert
      await expect(controller.update('1', updateBoardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  /**
   * Testes para DELETE /boards/:id (delete)
   */
  describe('DELETE /boards/:id - delete', () => {
    it('deve deletar um board com sucesso', async () => {
      // Setup do mock
      service.delete.mockResolvedValue({ message: 'Board deletado com sucesso' });

      // Act
      const result = await controller.delete('1');

      // Assert
      expect(result.message).toContain('deletado');
      expect(service.delete).toHaveBeenCalledWith('1');
    });

    it('deve retornar erro ao deletar board inexistente', async () => {
      // Setup do mock
      service.delete.mockRejectedValue(
        new NotFoundException('Board não encontrado'),
      );

      // Act & Assert
      await expect(controller.delete('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
