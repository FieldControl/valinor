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
import { BoardsService } from './boards.service';
import {
 
 
 ,

  CreateBoardDto,
  UpdateBoardDto,
  BoardResponseDto,
} from '../dto/board.dto';
import { BoardEntity } from '../entities/board.entity';

/**
 * Controller de Boards
 * Define as rotas HTTP para operações de boards
 * Utiliza injeção de dependência para o serviço
 */
@Controller('boards')
export class BoardsController {
  constructor(private readonly boardsService: BoardsService) {}

  /**
   * POST /boards
   * Cria um novo board
   * @param createBoardDto - Dados do board
   * @returns O board criado com status 201 Created
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createBoardDto: CreateBoardDto): Promise<BoardEntity> {
    return this.boardsService.create(createBoardDto);
  }

  /**
   * GET /boards
   * Lista todos os boards existentes
   * @returns Array de todos os boards
   */
  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(): Promise<BoardEntity[]> {
    return this.boardsService.findAll();
  }

  /**
   * GET /boards/:id
   * Obtém um board específico pelo ID
   * @param id - ID do board
   * @returns O board completo com suas colunas e cartões
   */
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string): Promise<BoardEntity> {
    return this.boardsService.findOne(id);
  }

  /**
   * PATCH /boards/:id
   * Atualiza um board existente
   * @param id - ID do board
   * @param updateBoardDto - Dados a atualizar
   * @returns O board atualizado
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() updateBoardDto: UpdateBoardDto,
  ): Promise<BoardEntity> {
    return this.boardsService.update(id, updateBoardDto);
  }

  /**
   * DELETE /boards/:id
   * Deleta um board e todas suas dependências
   * @param id - ID do board
   * @returns Confirmação de deleção com status 200 OK
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string): Promise<{ message: string }> {
    return this.boardsService.delete(id);
  }
}
