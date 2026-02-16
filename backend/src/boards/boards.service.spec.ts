import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BoardsService } from './boards.service';
import { BoardEntity } from '../entities/board.entity';
import { CreateBoardDto, UpdateBoardDto } from '../dto/board.dto';
import { NotFoundException, BadRequestException } from '@nestjs/common';

/**
 * Testes unitários do BoardsService
 * Testa a lógica de negócio sem dependência do banco de dados real
 */
describe('BoardsService', () => {
  let service: BoardsService;
  let repository: Repository<BoardEntity>;

  // Mock de um board para testes
  const mockBoard: BoardEntity = {
    id: '1',
    title: 'Meu Board de Teste',
    description: 'Uma descrição de teste',
    columns: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Setup antes de cada teste
  beforeEach(async () => {
    // Cria um módulo de teste com mock do repositório
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BoardsService,
        {
          // Mock do repositório do TypeORM
          provide: getRepositoryToken(BoardEntity),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            find: jest.fn(),
            findOne: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    // Obtém instâncias do serviço e repositório
    service = module.get<BoardsService>(BoardsService);
    repository = module.get<Repository<BoardEntity>>(
      getRepositoryToken(BoardEntity),
    );
  });

  /**
   * Testa se o serviço está definido
   */
  describe('BoardsService - Instância', () => {
    it('deve estar definido', () => {
      expect(service).toBeDefined();
    });
  });

  /**
   * Testes da função create()
   */
  describe('create', () => {
    it('deve criar um novo board com sucesso', async () => {
      // Arrange - Preparar dados
      const createBoardDto: CreateBoardDto = {
        title: 'Novo Board',
        description: 'Uma descrição',
      };

      // Setup dos mocks
      jest.spyOn(repository, 'create').mockReturnValue(mockBoard);
      jest.spyOn(repository, 'save').mockResolvedValue(mockBoard);
      jest.spyOn(repository, 'findOne').mockResolvedValue(mockBoard);

      // Act - Executar ação
      const result = await service.create(createBoardDto);

      // Assert - Verificar resultado
      expect(result).toEqual(mockBoard);
      expect(repository.create).toHaveBeenCalledWith(createBoardDto);
      expect(repository.save).toHaveBeenCalledWith(mockBoard);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['columns', 'columns.cards'],
      });
    });

    it('deve lançar BadRequestException se o título for vazio', async () => {
      // Arrange - Preparar dados inválidos
      const createBoardDto: CreateBoardDto = {
        title: '   ', // Apenas espaços
      };

      // Act & Assert - Verificar exceção
      await expect(service.create(createBoardDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('deve lançar BadRequestException se o título não for fornecido', async () => {
      // Arrange - Preparar dados inválidos
      const createBoardDto: CreateBoardDto = {
        title: '',
      };

      // Act & Assert - Verificar exceção
      await expect(service.create(createBoardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  /**
   * Testes da função findAll()
   */
  describe('findAll', () => {
    it('deve retornar um array de boards', async () => {
      // Arrange - Preparar dados
      const mockBoards = [mockBoard, { ...mockBoard, id: '2' }];

      // Setup do mock
      jest.spyOn(repository, 'find').mockResolvedValue(mockBoards);

      // Act - Executar ação
      const result = await service.findAll();

      // Assert - Verificar resultado
      expect(result).toEqual(mockBoards);
      expect(repository.find).toHaveBeenCalled();
    });

    it('deve retornar um array vazio se não houver boards', async () => {
      // Setup do mock para retornar array vazio
      jest.spyOn(repository, 'find').mockResolvedValue([]);

      // Act & Assert
      const result = await service.findAll();
      expect(result).toEqual([]);
    });
  });

  /**
   * Testes da função findOne()
   */
  describe('findOne', () => {
    it('deve retornar um board específico pelo ID', async () => {
      // Setup do mock
      jest.spyOn(repository, 'findOne').mockResolvedValue(mockBoard);

      // Act
      const result = await service.findOne('1');

      // Assert
      expect(result).toEqual(mockBoard);
      expect(repository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
        relations: ['columns', 'columns.cards'],
      });
    });

    it('deve lançar NotFoundException se o board não existir', async () => {
      // Setup do mock para retornar null
      jest.spyOn(repository, 'findOne').mockResolvedValue(null);

      // Act & Assert
      await expect(service.findOne('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  /**
   * Testes da função update()
   */
  describe('update', () => {
    it('deve atualizar um board com sucesso', async () => {
      // Arrange
      const updateBoardDto: UpdateBoardDto = {
        title: 'Título Atualizado',
        description: 'Descrição Atualizada',
      };

      const updatedBoard = {
        ...mockBoard,
        ...updateBoardDto,
      };

      // Setup dos mocks
      jest.spyOn(repository, 'findOne')
        .mockResolvedValueOnce(mockBoard) // Primeira chamada em findOne
        .mockResolvedValueOnce(updatedBoard); // Segunda chamada em findOne no final
      jest.spyOn(repository, 'save').mockResolvedValue(updatedBoard);

      // Act
      const result = await service.update('1', updateBoardDto);

      // Assert
      expect(result.title).toBe('Título Atualizado');
      expect(result.description).toBe('Descrição Atualizada');
      expect(repository.save).toHaveBeenCalled();
    });

    it('deve lançar exceção se tentar atualizar com título vazio', async () => {
      // Arrange
      const updateBoardDto: UpdateBoardDto = {
        title: '   ',
      };

      jest.spyOn(repository, 'findOne').mockResolvedValue(mockBoard);

      // Act & Assert
      await expect(service.update('1', updateBoardDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  /**
   * Testes da função delete()
   */
  describe('delete', () => {
    it('deve deletar um board com sucesso', async () => {
      // Setup dos mocks
      jest.spyOn(repository, 'findOne').mockResolvedValue(mockBoard);
      jest.spyOn(repository, 'remove').mockResolvedValue(mockBoard);

      // Act
      const result = await service.delete('1');

      // Assert
      expect(result.message).toContain('deletado');
      expect(repository.remove).toHaveBeenCalledWith(mockBoard);
    });

    it('deve lançar NotFoundException ao tentar deletar board inexistente', async () => {
      // Setup do mock
      jest.spyOn(repository, 'findOne').mockResolvedValue(null);

      // Spy na exceção
      jest.spyOn(service, 'findOne').mockRejectedValue(new NotFoundException());

      // Act & Assert
      await expect(service.delete('id-inexistente')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
