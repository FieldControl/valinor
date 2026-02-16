import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ColumnsService } from './columns.service';
import { CreateColumnDto, UpdateColumnDto } from '../dto/column.dto';
import { ColumnEntity } from '../entities/column.entity';

/**
 * Controller de Colunas
 * Define as rotas HTTP para operações de colunas
 */
@Controller('boards/:boardId/columns')
export class ColumnsController {
  constructor(private readonly columnsService: ColumnsService) {}

  /**
   * POST /boards/:boardId/columns
   * Cria uma nova coluna em um board
   * @param boardId - ID do board
   * @param createColumnDto - Dados da coluna
   * @returns A coluna criada com status 201 Created
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('boardId') boardId: string,
    @Body() createColumnDto: CreateColumnDto,
  ): Promise<ColumnEntity> {
    return this.columnsService.create(boardId, createColumnDto);
  }

  /**
   * GET /boards/:boardId/columns
   * Lista todas as colunas de um board
   * @param boardId - ID do board
   * @returns Array de colunas do board
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findByBoard(
    ,
  
    @Param('boardId') boardId: string,
  ): Promise<ColumnEntity[]> {
    return this.columnsService.findByBoard(boardId);
  }

  /**
   * GET /boards/:boardId/columns/:id
   * Obtém uma coluna específica
   * @param boardId - ID do board (para validação de contexto)
   * @param id - ID da coluna
   * @returns A coluna encontrada
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
  ): Promise<ColumnEntity> {
    return this.columnsService.findOne(id);
  }

  /**
   * PATCH /boards/:boardId/columns/:id
   * Atualiza uma coluna existente
   * @param boardId - ID do board (para validação de contexto)
   * @param id - ID da coluna
   * @param updateColumnDto - Dados a atualizar
   * @returns A coluna atualizada
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
    @Body() updateColumnDto: UpdateColumnDto,
  ): Promise<ColumnEntity> {
    return this.columnsService.update(id, updateColumnDto);
  }

  /**
   * DELETE /boards/:boardId/columns/:id
   * Deleta uma coluna e seus cartões
   * @param boardId - ID do board (para validação de contexto)
   * @param id - ID da coluna
   * @returns Confirmação de deleção com status 200 OK
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Param('boardId') boardId: string,
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    return this.columnsService.delete(id);
  }
}
