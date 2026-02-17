import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BoardEntity } from '../entities/board.entity';
import { CreateBoardDto, UpdateBoardDto } from '../dto/board.dto';
import { KanbanGateway } from '../kanban.gateway';

/**
 * Serviço de Boards
 * Encapsula toda a lógica de negócio relacionada a boards
 * Segue o princípio de Single Responsibility
 */
@Injectable()
export class BoardsService {
  constructor(
    @InjectRepository(BoardEntity)
    private boardRepository: Repository<BoardEntity>,
    private kanbanGateway: KanbanGateway,
  ) {}

  /**
   * Cria um novo board
   * @param createBoardDto - Dados do board a ser criado
   * @returns O board criado
   */
  async create(createBoardDto: CreateBoardDto): Promise<BoardEntity> {
    // Valida se o título foi fornecido
    if (!createBoardDto.title || createBoardDto.title.trim() === '') {
      throw new BadRequestException('O título do board é obrigatório');
    }

    // Cria a instância do board
    const board = this.boardRepository.create(createBoardDto);

    // Salva no banco de dados
    const savedBoard = await this.boardRepository.save(board);

    // Retorna o board com suas relações carregadas
    const result = await this.boardRepository.findOne({
      where: { id: savedBoard.id },
      relations: ['columns', 'columns.cards'],
    });

    // Emite evento de board criado em tempo real
    if (result) {
      this.kanbanGateway.emitBoardCreated(result);
    }

    return result as BoardEntity;
  }

  /**
   * Busca todos os boards
   * @returns Lista de todos os boards com suas colunas
   */
  async findAll(): Promise<BoardEntity[]> {
    return this.boardRepository.find({
      relations: ['columns', 'columns.cards'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  /**
   * Busca um board específico pelo ID
   * @param id - ID do board
   * @returns O board encontrado ou lança exceção
   */
  async findOne(id: string): Promise<BoardEntity> {
    // Busca o board com suas relações (colunas e cartões)
    const board = await this.boardRepository.findOne({
      where: { id },
      relations: ['columns', 'columns.cards'],
    });

    // Se o board não foi encontrado, lança exceção
    if (!board) {
      throw new NotFoundException(`Board com ID ${id} não foi encontrado`);
    }

    return board;
  }

  /**
   * Atualiza um board existente
   * @param id - ID do board
   * @param updateBoardDto - Dados a atualizar
   * @returns O board atualizado
   */
  async update(
    id: string,
    updateBoardDto: UpdateBoardDto,
  ): Promise<BoardEntity> {
    // Verifica se o board existe
    const board = await this.findOne(id);

    // Atualiza apenas os campos fornecidos
    if (updateBoardDto.title !== undefined) {
      if (updateBoardDto.title.trim() === '') {
        throw new BadRequestException('O título do board não pode ser vazio');
      }
      board.title = updateBoardDto.title;
    }

    if (updateBoardDto.description !== undefined) {
      board.description = updateBoardDto.description;
    }

    // Salva as alterações no banco
    await this.boardRepository.save(board);

    // Retorna o board com suas relações carregadas
    const result = await this.boardRepository.findOne({
      where: { id },
      relations: ['columns', 'columns.cards'],
    });

    // Emite evento de board atualizado em tempo real
    if (result) {
      this.kanbanGateway.emitBoardUpdated(result);
    }

    return result as BoardEntity;
  }

  /**
   * Deleta um board e todas suas colunas e cartões (em cascata)
   * @param id - ID do board
   * @returns Confirmação de deleção
   */
  async delete(id: string): Promise<{ message: string }> {
    // Verifica se o board existe
    const board = await this.findOne(id);

    // Deleta o board (as colunas e cartões serão deletados em cascata)
    await this.boardRepository.remove(board);

    // Emite evento de board deletado em tempo real
    this.kanbanGateway.emitBoardDeleted(id);

    return { message: `Board ${id} foi deletado com sucesso` };
  }
}

