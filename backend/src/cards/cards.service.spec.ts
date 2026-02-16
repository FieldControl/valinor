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
  let cardRepository: Repository<CardEntity>;
  let columnRepository: Repository<ColumnEntity>;

  // Mock de uma coluna para testes
  const mockColumn: ColumnEntity = {
    id: '1',
    title: 'To Do',
    order: 0,
    boardId: '1',
    board: null,
    cards: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Mock de um cartão para testes
  const mockCard: CardEntity = {
    id: '1',
    title: 'Implementar login',
    description: 'Adicionar autenticação',
    order: 0,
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
    cardRepository = module.get<Repository<CardEntity>>(
      getRepositoryToken(CardEntity),
    );
    columnRepository = module.get<Repository<ColumnEntity>>(
      getRepositoryToken(ColumnEntity),
    );
  });

  describe('create', () => {
    it('deve criar um novo cartão com sucesso', async () => {
      const createCardDto: CreateCardDto = {
        title: 'Nova tarefa',
        description: 'Descrição da tarefa',
      };

      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(mockColumn);
      jest.spyOn(cardRepository, 'create').mockReturnValue(mockCard);
      jest.spyOn(cardRepository, 'save').mockResolvedValue(mockCard);

      const result = await service.create('1', createCardDto);

      expect(result).toEqual(mockCard);
      expect(columnRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('deve lançar NotFoundException se a coluna não existir', async () => {
      const createCardDto: CreateCardDto = {
        title: 'Nova tarefa',
      };

      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create('id-inexistente', createCardDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('deve lançar BadRequestException se o título for vazio', async () => {
      const createCardDto: CreateCardDto = {
        title: '   ',
      };

      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(mockColumn);

      await expect(service.create('1', createCardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findByColumn', () => {
    it('deve retornar os cartões de uma coluna', async () => {
      const cards = [mockCard, { ...mockCard, id: '2', title: 'Outra tarefa' }];

      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(mockColumn);
      jest.spyOn(cardRepository, 'find').mockResolvedValue(cards);

      const result = await service.findByColumn('1');

      expect(result).toEqual(cards);
    });

    it('deve lançar NotFoundException se a coluna não existir', async () => {
      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findByColumn('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findOne', () => {
    it('deve retornar um cartão específico', async () => {
      jest.spyOn(cardRepository, 'findOne').mockResolvedValue(mockCard);

      const result = await service.findOne('1');

      expect(result).toEqual(mockCard);
    });

    it('deve lançar NotFoundException se o cartão não existir', async () => {
      jest.spyOn(cardRepository, 'findOne').mockResolvedValue(null);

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

      jest.spyOn(cardRepository, 'findOne').mockResolvedValue(mockCard);
      jest.spyOn(cardRepository, 'save').mockResolvedValue(updatedCard);

      const result = await service.update('1', updateCardDto);

      expect(result.title).toBe('Tarefa atualizada');
      expect(cardRepository.save).toHaveBeenCalled();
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

      const updatedCard = { ...mockCard, columnId: '2' };

      jest.spyOn(cardRepository, 'findOne').mockResolvedValue(mockCard);
      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(newColumn);
      jest.spyOn(cardRepository, 'save').mockResolvedValue(updatedCard);

      const result = await service.update('1', updateCardDto);

      expect(result.columnId).toBe('2');
      expect(columnRepository.findOne).toHaveBeenCalledWith({
        where: { id: '2' },
      });
    });

    it('deve lançar BadRequestException ao mover para coluna inexistente', async () => {
      const updateCardDto: UpdateCardDto = {
        columnId: 'id-inexistente',
      };

      jest.spyOn(cardRepository, 'findOne').mockResolvedValue(mockCard);
      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(null);

      await expect(service.update('1', updateCardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('delete', () => {
    it('deve deletar um cartão com sucesso', async () => {
      jest.spyOn(cardRepository, 'findOne').mockResolvedValue(mockCard);
      jest.spyOn(cardRepository, 'remove').mockResolvedValue(mockCard);

      const result = await service.delete('1');

      expect(result.message).toContain('deletado');
      expect(cardRepository.remove).toHaveBeenCalledWith(mockCard);
    });
  });
});
