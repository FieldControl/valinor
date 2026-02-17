import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ColumnEntity } from '../entities/column.entity';
import { BoardEntity } from '../entities/board.entity';
import { CreateColumnDto, UpdateColumnDto } from '../dto/column.dto';
import { KanbanGateway } from '../kanban.gateway';

/**
 * Serviço de Colunas (Columns)
 * Gerencia toda a lógica de negócio relacionada a colunas do Kanban
 */
@Injectable()
export class ColumnsService {
  constructor(
    @InjectRepository(ColumnEntity)
    private columnRepository: Repository<ColumnEntity>,
    @InjectRepository(BoardEntity)
    private boardRepository: Repository<BoardEntity>,
    private kanbanGateway: KanbanGateway,
  ) {}

  /**
   * Cria uma nova coluna em um board
   * @param boardId - ID do board onde a coluna será criada
   * @param createColumnDto - Dados da coluna
   * @returns A coluna criada
   */
  async create(
    boardId: string,
    createColumnDto: CreateColumnDto,
  ): Promise<ColumnEntity> {
    // Valida se o board existe
    const board = await this.boardRepository.findOne({
      where: { id: boardId },
    });
    if (!board) {
      throw new NotFoundException(`Board com ID ${boardId} não foi encontrado`);
    }

    // Valida o título
    if (!createColumnDto.title || createColumnDto.title.trim() === '') {
      throw new BadRequestException('O título da coluna é obrigatório');
    }

    // Calcula a ordem se não fornecida
    const order = createColumnDto.order ?? (await this.getNextOrder(boardId));

    // Cria a coluna
    const column = this.columnRepository.create({
      ...createColumnDto,
      boardId,
      order,
    });

    const savedColumn = await this.columnRepository.save(column);

    // Retorna a coluna com suas relações carregadas
    const result = await this.columnRepository.findOne({
      where: { id: savedColumn.id },
      relations: ['cards'],
    });

    // Emite evento de coluna criada em tempo real
    if (result) {
      this.kanbanGateway.emitColumnCreated(result);
    }

    return result as ColumnEntity;
  }

  /**
   * Busca todas as colunas de um board
   * @param boardId - ID do board
   * @returns Lista de colunas ordenadas
   */
  async findByBoard(boardId: string): Promise<ColumnEntity[]> {
    // Valida se o board existe
    const board = await this.boardRepository.findOne({
      where: { id: boardId },
    });
    if (!board) {
      throw new NotFoundException(`Board com ID ${boardId} não foi encontrado`);
    }

    return this.columnRepository.find({
      where: { boardId },
      relations: ['cards'],
      order: { order: 'ASC' },
    });
  }

  /**
   * Busca uma coluna específica
   * @param id - ID da coluna
   * @returns A coluna encontrada
   */
  async findOne(id: string): Promise<ColumnEntity> {
    const column = await this.columnRepository.findOne({
      where: { id },
      relations: ['cards'],
    });

    if (!column) {
      throw new NotFoundException(`Coluna com ID ${id} não foi encontrada`);
    }

    return column;
  }

  /**
   * Atualiza uma coluna existente
   * @param id - ID da coluna
   * @param updateColumnDto - Dados a atualizar
   * @returns A coluna atualizada
   */
  async update(
    id: string,
    updateColumnDto: UpdateColumnDto,
  ): Promise<ColumnEntity> {
    const column = await this.findOne(id);

    if (updateColumnDto.title !== undefined) {
      if (updateColumnDto.title.trim() === '') {
        throw new BadRequestException('O título da coluna não pode ser vazio');
      }
      column.title = updateColumnDto.title;
    }

    if (updateColumnDto.order !== undefined) {
      column.order = updateColumnDto.order;
    }

    await this.columnRepository.save(column);

    // Retorna a coluna com suas relações carregadas
    const result = await this.columnRepository.findOne({
      where: { id },
      relations: ['cards'],
    });

    // Emite evento de coluna atualizada em tempo real
    if (result) {
      this.kanbanGateway.emitColumnUpdated(result);
    }

    return result as ColumnEntity;
  }

  /**
   * Deleta uma coluna e todos seus cartões
   * @param id - ID da coluna
   * @returns Confirmação de deleção
   */
  async delete(id: string): Promise<{ message: string }> {
    const column = await this.findOne(id);

    await this.columnRepository.remove(column);

    // Emite evento de coluna deletada em tempo real
    this.kanbanGateway.emitColumnDeleted(id);

    return { message: `Coluna ${id} foi deletada com sucesso` };
  }

  /**
   * Obtém a próxima ordem disponível para uma coluna em um board
   * @param boardId - ID do board
   * @returns O próximo número de ordem
   * @private
   */
  private async getNextOrder(boardId: string): Promise<number> {
    const lastColumn = await this.columnRepository.findOne({
      where: { boardId },
      order: { order: 'DESC' },
    });

    return (lastColumn?.order ?? -1) + 1;
  }
}

