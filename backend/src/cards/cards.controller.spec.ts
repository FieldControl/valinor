import { Test, TestingModule } from '@nestjs/testing';
import { CardsController } from './cards.controller';
import { CardsService } from './cards.service';
import { CardEntity } from '../entities/card.entity';
import { CreateCardDto, UpdateCardDto } from '../dto/card.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

/**
 * Testes E2E do CardsController
 * Testa os endpoints da API de cartões
 */
describe('CardsController', () => {
  let controller: CardsController;
  let service: jest.Mocked<CardsService>;

  // Mock de um cartão para testes
  const mockCard: CardEntity = {
    id: 'card-1',
    title: 'Implementar login',
    description: 'Adicionar autenticação',
    order: 0,
    columnId: 'col-1',
    column: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CardsController],
      providers: [
        {
          provide: CardsService,
          useValue: {
            create: jest.fn(),
            findByColumn: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CardsController>(CardsController);
    service = module.get(CardsService) as jest.Mocked<CardsService>;
  });

  describe('CardsController - Instância', () => {
    it('deve estar definido', () => {
      expect(controller).toBeDefined();
    });
  });

  /**
   * Testes para POST /columns/:columnId/cards (create)
   */
  describe('POST /columns/:columnId/cards - create', () => {
    it('deve criar um novo cartão com sucesso', async () => {
      // Arrange
      const createCardDto: CreateCardDto = {
        title: 'Implementar logout',
        description: 'Fazer logout',
      };

      // Setup do mock
      service.create.mockResolvedValue(mockCard);

      // Act
      const result = await controller.create('col-1', createCardDto);

      // Assert
      expect(result).toEqual(mockCard);
      expect(service.create).toHaveBeenCalledWith('col-1', createCardDto);
    });

    it('deve retornar erro ao criar cartão em coluna inexistente', async () => {
      // Arrange
      const createCardDto: CreateCardDto = {
        title: 'Nova tarefa',
      };

      // Setup do mock
      service.create.mockRejectedValue(
        new NotFoundException('Coluna não encontrada'),
      );

      // Act & Assert
      await expect(
        controller.create('col-inexistente', createCardDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('deve retornar erro ao criar cartão com título vazio', async () => {
      // Arrange
      const createCardDto: CreateCardDto = {
        title: '   ',
      };

      // Setup do mock
      service.create.mockRejectedValue(
        new BadRequestException('Título do cartão é obrigatório'),
      );

      // Act & Assert
      await expect(controller.create('col-1', createCardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  /**
   * Testes para GET /columns/:columnId/cards (findByColumn)
   */
  describe('GET /columns/:columnId/cards - findByColumn', () => {
    it('deve retornar lista de cartões da coluna', async () => {
      // Arrange
      const mockCards = [
        mockCard,
        { ...mockCard, id: 'card-2', title: 'Implementar cadastro' },
        { ...mockCard, id: 'card-3', title: 'Implementar perfil' },
      ];

      // Setup do mock
      service.findByColumn.mockResolvedValue(mockCards);

      // Act
      const result = await controller.findByColumn('col-1');

      // Assert
      expect(result).toEqual(mockCards);
      expect(result.length).toBe(3);
      expect(service.findByColumn).toHaveBeenCalledWith('col-1');
    });

    it('deve retornar array vazio quando coluna não tem cartões', async () => {
      // Setup do mock
      service.findByColumn.mockResolvedValue([]);

      // Act
      const result = await controller.findByColumn('col-1');

      // Assert
      expect(result).toEqual([]);
    });

    it('deve retornar erro ao buscar cartões de coluna inexistente', async () => {
      // Setup do mock
      service.findByColumn.mockRejectedValue(
        new NotFoundException('Coluna não encontrada'),
      );

      // Act & Assert
      await expect(
        controller.findByColumn('col-inexistente'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  /**
   * Testes para GET /cards/:id (findOne)
   */
  describe('GET /cards/:id - findOne', () => {
    it('deve retornar um cartão específico', async () => {
      // Setup do mock
      service.findOne.mockResolvedValue(mockCard);

      // Act
      const result = await controller.findOne('col-1', 'card-1');

      // Assert
      expect(result).toEqual(mockCard);
      expect(service.findOne).toHaveBeenCalledWith('card-1');
    });

    it('deve retornar erro ao buscar cartão inexistente', async () => {
      // Setup do mock
      service.findOne.mockRejectedValue(
        new NotFoundException('Cartão não encontrado'),
      );

      // Act & Assert
      await expect(controller.findOne('col-1', 'card-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  /**
   * Testes para PATCH /cards/:id (update)
   */
  describe('PATCH /cards/:id - update', () => {
    it('deve atualizar um cartão com sucesso', async () => {
      // Arrange
      const updateCardDto: UpdateCardDto = {
        title: 'Implementar login - URGENTE',
        description: 'Adicionar autenticação segura',
      };

      const updatedCard = { ...mockCard, ...updateCardDto };

      // Setup do mock
      service.update.mockResolvedValue(updatedCard);

      // Act
      const result = await controller.update('col-1', 'card-1', updateCardDto);

      // Assert
      expect(result.title).toBe('Implementar login - URGENTE');
      expect(result.description).toBe('Adicionar autenticação segura');
      expect(service.update).toHaveBeenCalledWith('card-1', updateCardDto);
    });

    it('deve mover cartão para outra coluna', async () => {
      // Arrange
      const updateCardDto: UpdateCardDto = {
        columnId: 'col-2',
      };

      const movedCard = { ...mockCard, columnId: 'col-2' };

      // Setup do mock
      service.update.mockResolvedValue(movedCard);

      // Act
      const result = await controller.update('col-1', 'card-1', updateCardDto);

      // Assert
      expect(result.columnId).toBe('col-2');
      expect(service.update).toHaveBeenCalledWith('card-1', updateCardDto);
    });

    it('deve atualizar apenas a apresentação do cartão', async () => {
      // Arrange
      const updateCardDto: UpdateCardDto = {
        order: 5,
      };

      const updatedCard = { ...mockCard, order: 5 };

      // Setup do mock
      service.update.mockResolvedValue(updatedCard);

      // Act
      const result = await controller.update('col-1', 'card-1', updateCardDto);

      // Assert
      expect(result.order).toBe(5);
      expect(service.update).toHaveBeenCalledWith('card-1', updateCardDto);
    });

    it('deve retornar erro ao atualizar cartão inexistente', async () => {
      // Arrange
      const updateCardDto: UpdateCardDto = {
        title: 'Nova tarefa',
      };

      // Setup do mock
      service.update.mockRejectedValue(
        new NotFoundException('Cartão não encontrado'),
      );

      // Act & Assert
      await expect(
        controller.update('col-1', 'card-inexistente', updateCardDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('deve retornar erro ao mover cartão para coluna inexistente', async () => {
      // Arrange
      const updateCardDto: UpdateCardDto = {
        columnId: 'col-inexistente',
      };

      // Setup do mock
      service.update.mockRejectedValue(
        new BadRequestException('Coluna de destino não existe'),
      );

      // Act & Assert
      await expect(controller.update('col-1', 'card-1', updateCardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  /**
   * Testes para DELETE /cards/:id (delete)
   */
  describe('DELETE /cards/:id - delete', () => {
    it('deve deletar um cartão com sucesso', async () => {
      // Setup do mock
      service.delete.mockResolvedValue({
        message: 'Cartão deletado com sucesso',
      });

      // Act
      const result = await controller.delete('col-1', 'card-1');

      // Assert
      expect(result.message).toContain('deletado');
      expect(service.delete).toHaveBeenCalledWith('card-1');
    });

    it('deve retornar erro ao deletar cartão inexistente', async () => {
      // Setup do mock
      service.delete.mockRejectedValue(
        new NotFoundException('Cartão não encontrado'),
      );

      // Act & Assert
      await expect(controller.delete('col-1', 'card-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
