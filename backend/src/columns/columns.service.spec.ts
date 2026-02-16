import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ColumnsService } from './columns.service';
import { ColumnEntity } from '../entities/column.entity';
import { BoardEntity } from '../entities/board.entity';
import { CreateColumnDto, UpdateColumnDto } from '../dto/column.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

/**
 * Testes unitários do ColumnsService
 */
describe('ColumnsService', () => {
  let service: ColumnsService;
  let columnRepository: jest.Mocked<Repository<ColumnEntity>>;
  let boardRepository: jest.Mocked<Repository<BoardEntity>>;

  // Mock de um board para testes
  const mockBoard: BoardEntity = {
    id: 'board-1',
    title: 'Board de Teste',
    description: 'Descrição do board',
    columns: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Mock de uma coluna para testes
  const mockColumn: ColumnEntity = {
    id: 'column-1',
    title: 'To Do',
    order: 0,
    boardId: 'board-1',
    board: mockBoard,
    cards: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockColumn2: ColumnEntity = {
    id: 'column-2',
    title: 'In Progress',
    order: 1,
    boardId: 'board-1',
    board: mockBoard,
    cards: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ColumnsService,
        {
          provide: getRepositoryToken(ColumnEntity),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(BoardEntity),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ColumnsService>(ColumnsService);
    columnRepository = module.get(getRepositoryToken(ColumnEntity));
    boardRepository = module.get(getRepositoryToken(BoardEntity));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('deve criar uma nova coluna com sucesso', async () => {
      const createColumnDto: CreateColumnDto = {
        title: 'In Progress',
        order: 1,
      };

      boardRepository.findOne.mockResolvedValue(mockBoard);
      columnRepository.create.mockReturnValue(mockColumn);
      columnRepository.save.mockResolvedValue(mockColumn);
      columnRepository.findOne.mockResolvedValue(mockColumn);

      const result = await service.create('board-1', createColumnDto);

      expect(result).toEqual(mockColumn);
      expect(boardRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'board-1' },
      });
      expect(columnRepository.create).toHaveBeenCalled();
      expect(columnRepository.save).toHaveBeenCalled();
      expect(columnRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'column-1' },
        relations: ['cards'],
      });
    });

    it('deve lançar NotFoundException se o board não existir', async () => {
      const createColumnDto: CreateColumnDto = {
        title: 'In Progress',
      };

      boardRepository.findOne.mockResolvedValue(null);

      await expect(service.create('id-inexistente', createColumnDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('deve lançar BadRequestException se o título for vazio', async () => {
      const createColumnDto: CreateColumnDto = {
        title: '   ',
      };

      boardRepository.findOne.mockResolvedValue(mockBoard);

      await expect(service.create('board-1', createColumnDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findByBoard', () => {
    it('deve retornar as colunas de um board ordenadas', async () => {
      const columns = [mockColumn, mockColumn2];

      boardRepository.findOne.mockResolvedValue(mockBoard);
      columnRepository.find.mockResolvedValue(columns);

      const result = await service.findByBoard('board-1');

      expect(result).toEqual(columns);
      expect(boardRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'board-1' },
      });
      expect(columnRepository.find).toHaveBeenCalledWith({
        where: { boardId: 'board-1' },
        relations: ['cards'],
        order: { order: 'ASC' },
      });
    });

    it('deve lançar NotFoundException se o board não existir', async () => {
      boardRepository.findOne.mockResolvedValue(null);

      await expect(service.findByBoard('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findOne', () => {
    it('deve retornar uma coluna específica com seus cartões', async () => {
      columnRepository.findOne.mockResolvedValue(mockColumn);

      const result = await service.findOne('column-1');

      expect(result).toEqual(mockColumn);
      expect(columnRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'column-1' },
        relations: ['cards'],
      });
    });

    it('deve lançar NotFoundException se a coluna não existir', async () => {
      columnRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('deve atualizar uma coluna com sucesso', async () => {
      const updateColumnDto: UpdateColumnDto = {
        title: 'Em Progresso',
        order: 1,
      };

      const updatedColumn = { ...mockColumn, ...updateColumnDto };

      columnRepository.findOne
        .mockResolvedValueOnce(mockColumn)
        .mockResolvedValueOnce(updatedColumn);
      columnRepository.save.mockResolvedValue(updatedColumn);

      const result = await service.update('column-1', updateColumnDto);

      expect(result.title).toBe('Em Progresso');
      expect(result.order).toBe(1);
      expect(columnRepository.save).toHaveBeenCalled();
    });

    it('deve lançar NotFoundException se a coluna não existir', async () => {
      const updateColumnDto: UpdateColumnDto = {
        title: 'Nova coluna',
      };

      columnRepository.findOne.mockResolvedValue(null);

      await expect(service.update('id-inexistente', updateColumnDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('deve lançar BadRequestException se tentar atualizar com título vazio', async () => {
      const updateColumnDto: UpdateColumnDto = {
        title: '   ',
      };

      columnRepository.findOne.mockResolvedValue(mockColumn);

      await expect(service.update('column-1', updateColumnDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('deve atualizar apenas a ordem da coluna', async () => {
      const updateColumnDto: UpdateColumnDto = {
        order: 5,
      };

      const updatedColumn = { ...mockColumn, order: 5 };

      columnRepository.findOne
        .mockResolvedValueOnce(mockColumn)
        .mockResolvedValueOnce(updatedColumn);
      columnRepository.save.mockResolvedValue(updatedColumn);

      const result = await service.update('column-1', updateColumnDto);

      expect(result.order).toBe(5);
      expect(columnRepository.save).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('deve deletar uma coluna com sucesso', async () => {
      columnRepository.findOne.mockResolvedValue(mockColumn);
      columnRepository.remove.mockResolvedValue(mockColumn);

      const result = await service.delete('column-1');

      expect(result.message).toContain('deletada com sucesso');
      expect(columnRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'column-1' },
        relations: ['cards'],
      });
      expect(columnRepository.remove).toHaveBeenCalledWith(mockColumn);
    });

    it('deve lançar NotFoundException ao tentar deletar coluna inexistente', async () => {
      columnRepository.findOne.mockResolvedValue(null);

      await expect(service.delete('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
