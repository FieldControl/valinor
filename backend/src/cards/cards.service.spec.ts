import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CardsService } from './cards.service';
import { CardEntity } from '../entities/card.entity';
import { ColumnEntity } from '../entities/column.entity';
import { CreateCardDto, UpdateCardDto } from '../dto/card.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

/**
 * Testes unitários do CardsService
 */
describe('CardsService', () => {
  let service: CardsService;
  let cardRepository: jest.Mocked<Repository<CardEntity>>;
  let columnRepository: jest.Mocked<Repository<ColumnEntity>>;

  // Mock de uma coluna para testes
  const mockColumn: ColumnEntity = {
    id: '1',
    title: 'To Do',
    order: 0,
    boardId: 'board-1',
    board: null,
    cards: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Mock de um cartão para testes
  const mockCard: CardEntity = {
    id: 'card-1',
    title: 'Implementar login',
    description: 'Adicionar autenticação',
    order: 0,
    columnId: '1',
    column: mockColumn,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCard2: CardEntity = {
    id: 'card-2',
    title: 'Outra tarefa',
    description: 'Outra descrição',
    order: 1,
    columnId: '1',
    column: mockColumn,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CardsService,
        {
          provide: getRepositoryToken(CardEntity),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(ColumnEntity),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CardsService>(CardsService);
    cardRepository = module.get(getRepositoryToken(CardEntity));
    columnRepository = module.get(getRepositoryToken(ColumnEntity));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar um novo cartão com sucesso', async () => {
      const createCardDto: CreateCardDto = {
        title: 'Nova tarefa',
        description: 'Descrição da tarefa',
      };

      columnRepository.findOne.mockResolvedValue(mockColumn);
      cardRepository.create.mockReturnValue(mockCard);
      cardRepository.save.mockResolvedValue(mockCard);
      cardRepository.findOne.mockResolvedValue(null);

      const result = await service.create('1', createCardDto);

      expect(result).toEqual(mockCard);
      expect(columnRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(cardRepository.create).toHaveBeenCalled();
      expect(cardRepository.save).toHaveBeenCalled();
    });

    it('deve lançar NotFoundException se a coluna não existir', async () => {
      const createCardDto: CreateCardDto = {
        title: 'Nova tarefa',
      };

      columnRepository.findOne.mockResolvedValue(null);

      await expect(
        service.create('id-inexistente', createCardDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('deve lançar BadRequestException se o título for vazio', async () => {
      const createCardDto: CreateCardDto = {
        title: '   ',
      };

      columnRepository.findOne.mockResolvedValue(mockColumn);

      await expect(service.create('1', createCardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findByColumn', () => {
    it('deve retornar os cartões de uma coluna ordenados', async () => {
      const cards = [mockCard, mockCard2];

      columnRepository.findOne.mockResolvedValue(mockColumn);
      cardRepository.find.mockResolvedValue(cards);

      const result = await service.findByColumn('1');

      expect(result).toEqual(cards);
      expect(columnRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(cardRepository.find).toHaveBeenCalledWith({
        where: { columnId: '1' },
        order: { order: 'ASC' },
      });
    });

    it('deve lançar NotFoundException se a coluna não existir', async () => {
      columnRepository.findOne.mockResolvedValue(null);

      await expect(service.findByColumn('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findOne', () => {
    it('deve retornar um cartão específico', async () => {
      cardRepository.findOne.mockResolvedValue(mockCard);

      const result = await service.findOne('card-1');

      expect(result).toEqual(mockCard);
      expect(cardRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'card-1' },
      });
    });

    it('deve lançar NotFoundException se o cartão não existir', async () => {
      cardRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('deve atualizar um cartão com sucesso', async () => {
      const updateCardDto: UpdateCardDto = {
        title: 'Tarefa atualizada',
        description: 'Nova descrição',
      };

      const updatedCard = { ...mockCard, ...updateCardDto };

      cardRepository.findOne.mockResolvedValue(mockCard);
      cardRepository.save.mockResolvedValue(updatedCard);

      const result = await service.update('card-1', updateCardDto);

      expect(result.title).toBe('Tarefa atualizada');
      expect(result.description).toBe('Nova descrição');
      expect(cardRepository.save).toHaveBeenCalled();
    });

    it('deve lançar NotFoundException se o cartão não existir', async () => {
      const updateCardDto: UpdateCardDto = {
        title: 'Tarefa atualizada',
      };

      cardRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('id-inexistente', updateCardDto),
      ).rejects.toThrow(NotFoundException);
    });

    it('deve lançar BadRequestException ao tentar atualizar título para vazio', async () => {
      const updateCardDto: UpdateCardDto = {
        title: '   ',
      };

      cardRepository.findOne.mockResolvedValue(mockCard);

      await expect(service.update('card-1', updateCardDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('deve mover um cartão para outra coluna (drag-and-drop)', async () => {
      const newColumn: ColumnEntity = {
        ...mockColumn,
        id: '2',
        title: 'In Progress',
      };

      const updateCardDto: UpdateCardDto = {
        columnId: '2',
      };

      const updatedCard = { ...mockCard, columnId: '2', order: 0 };

      cardRepository.findOne.mockResolvedValue(mockCard);
      columnRepository.findOne.mockResolvedValue(newColumn);
      cardRepository.save.mockResolvedValue(updatedCard);

      const result = await service.update('card-1', updateCardDto);

      expect(result.columnId).toBe('2');
      expect(columnRepository.findOne).toHaveBeenCalledWith({
        where: { id: '2' },
      });
    });

    it('deve lançar BadRequestException ao mover para coluna inexistente', async () => {
      const updateCardDto: UpdateCardDto = {
        columnId: 'id-inexistente',
      };

      cardRepository.findOne.mockResolvedValue(mockCard);
      columnRepository.findOne.mockResolvedValue(null);

      await expect(service.update('card-1', updateCardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('delete', () => {
    it('deve deletar um cartão com sucesso', async () => {
      cardRepository.findOne.mockResolvedValue(mockCard);
      cardRepository.remove.mockResolvedValue(mockCard);

      const result = await service.delete('card-1');

      expect(result.message).toContain('deletado com sucesso');
      expect(cardRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'card-1' },
      });
      expect(cardRepository.remove).toHaveBeenCalledWith(mockCard);
    });

    it('deve lançar NotFoundException ao tentar deletar cartão inexistente', async () => {
      cardRepository.findOne.mockResolvedValue(null);

      await expect(service.delete('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
