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
  let columnRepository: Repository<ColumnEntity>;
  let boardRepository: Repository<BoardEntity>;

  // Mock de um board para testes
  const mockBoard: BoardEntity = {
    id: '1',
    title: 'Board de Teste',
    description: 'Descrição',
    columns: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Mock de uma coluna para testes
  const mockColumn: ColumnEntity = {
    id: '1',
    title: 'To Do',
    order: 0,
    boardId: '1',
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
    columnRepository = module.get<Repository<ColumnEntity>>(
      getRepositoryToken(ColumnEntity),
    );
    boardRepository = module.get<Repository<BoardEntity>>(
      getRepositoryToken(BoardEntity),
    );
  });

  describe('create', () => {
    it('deve criar uma nova coluna com sucesso', async () => {
      const createColumnDto: CreateColumnDto = {
        title: 'In Progress',
        order: 1,
      };

      jest.spyOn(boardRepository, 'findOne').mockResolvedValue(mockBoard);
      jest.spyOn(columnRepository, 'create').mockReturnValue(mockColumn);
      jest.spyOn(columnRepository, 'save').mockResolvedValue(mockColumn);

      const result = await service.create('1', createColumnDto);

      expect(result).toEqual(mockColumn);
      expect(boardRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('deve lançar NotFoundException se o board não existir', async () => {
      const createColumnDto: CreateColumnDto = {
        title: 'In Progress',
      };

      jest.spyOn(boardRepository, 'findOne').mockResolvedValue(null);

      await expect(
        ,
      service.create('i).rejects.toThrow(NotFoundException);
    });

    it('deve lançar BadRequestException se o título for vazio', async () => {
      const createColumnDto: CreateColumnDto = {
        title: '   ',
      };

      jest.spyOn(boardRepository, 'findOne').mockResolvedValue(mockBoard);

      await expect(service.create('1', createColumnDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findByBoard', () => {
    it('deve retornar as colunas de um board', async () => {
      const columns = [
        
       ,
      
        mockColumn,
        { ...mockColumn, id: '2', title: 'In Progress' },
      ];

      jest.spyOn(boardRepository, 'findOne').mockResolvedValue(mockBoard);
      jest.spyOn(columnRepository, 'find').mockResolvedValue(columns);

      const result = await service.findByBoard('1');

      expect(result).toEqual(columns);
    });

    it('deve lançar NotFoundException se o board não existir', async () => {
      jest.spyOn(boardRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findByBoard('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findOne', () => {
    it('deve retornar uma coluna específica', async () => {
      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(mockColumn);

      const result = await service.findOne('1');

      expect(result).toEqual(mockColumn);
    });

    it('deve lançar NotFoundException se a coluna não existir', async () => {
      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(null);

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

      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(mockColumn);
      jest.spyOn(columnRepository, 'save').mockResolvedValue(updatedColumn);

      const result = await service.update('1', updateColumnDto);

      expect(result.title).toBe('Em Progresso');
      expect(columnRepository.save).toHaveBeenCalled();
    });

    it('deve lançar BadRequestException se tentar atualizar com título vazio', async () => {
      const updateColumnDto: UpdateColumnDto = {
        title: '   ',
      };

      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(mockColumn);

      await expect(service.update('1', updateColumnDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('delete', () => {
    it('deve deletar uma coluna com sucesso', async () => {
      jest.spyOn(columnRepository, 'findOne').mockResolvedValue(mockColumn);
      jest.spyOn(columnRepository, 'remove').mockResolvedValue(mockColumn);

      const result = await service.delete('1');

      expect(result.message).toContain('deletada');
      expect(columnRepository.remove).toHaveBeenCalledWith(mockColumn);
    });
  });
});
