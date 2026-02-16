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
import { CardsService } from './cards.service';
import { CreateCardDto, UpdateCardDto } from '../dto/card.dto';
import { CardEntity } from '../entities/card.entity';

/**
 * Controller de Cartões
 * Define as rotas HTTP para operações de cartões
 */
@Controller('columns/:columnId/cards')
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  /**
   * POST /columns/:columnId/cards
   * Cria um novo cartão em uma coluna
   * @param columnId - ID da coluna
   * @param createCardDto - Dados do cartão
   * @returns O cartão criado com status 201 Created
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Param('columnId') columnId: string,
    @Body() createCardDto: CreateCardDto,
  ): Promise<CardEntity> {
    return this.cardsService.create(columnId, createCardDto);
  }

  /**
   * GET /columns/:columnId/cards
   * Lista todos os cartões de uma coluna
   * @param columnId - ID da coluna
   * @returns Array de cartões da coluna
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findByColumn(
    ,
  
    @Param('columnId') columnId: string,
  ): Promise<CardEntity[]> {
    return this.cardsService.findByColumn(columnId);
  }

  /**
   * GET /columns/:columnId/cards/:id
   * Obtém um cartão específico
   * @param columnId - ID da coluna (para validação de contexto)
   * @param id - ID do cartão
   * @returns O cartão encontrado
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(
    @Param('columnId') columnId: string,
    @Param('id') id: string,
  ): Promise<CardEntity> {
    return this.cardsService.findOne(id);
  }

  /**
   * PATCH /columns/:columnId/cards/:id
   * Atualiza um cartão existente ou move para outra coluna
   * @param columnId - ID da coluna (para validação de contexto)
   * @param id - ID do cartão
   * @param updateCardDto - Dados a atualizar (pode incluir columnId para drag-drop)
   * @returns O cartão atualizado
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('columnId') columnId: string,
    @Param('id') id: string,
    @Body() updateCardDto: UpdateCardDto,
  ): Promise<CardEntity> {
    return this.cardsService.update(id, updateCardDto);
  }

  /**
   * DELETE /columns/:columnId/cards/:id
   * Deleta um cartão
   * @param columnId - ID da coluna (para validação de contexto)
   * @param id - ID do cartão
   * @returns Confirmação de deleção com status 200 OK
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(
    @Param('columnId') columnId: string,
    @Param('id') id: string,
  ): Promise<{ message: string }> {
    return this.cardsService.delete(id);
  }
}
