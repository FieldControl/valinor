import {
 
 
 ,

  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CardEntity } from '../entities/card.entity';
import { ColumnEntity } from '../entities/column.entity';
import { CreateCardDto, UpdateCardDto } from '../dto/card.dto';

/**
 * Serviço de Cartões (Cards)
 * Gerencia toda a lógica de negócio relacionada a cartões do Kanban
 */
@Injectable()
export class CardsService {
  constructor(
    @InjectRepository(CardEntity)
    private cardRepository: Repository<CardEntity>,
    @InjectRepository(ColumnEntity)
    private columnRepository: Repository<ColumnEntity>,
  ) {}

  /**
   * Cria um novo cartão em uma coluna
   * @param columnId - ID da coluna
   * @param createCardDto - Dados do cartão
   * @returns O cartão criado
   */
  async create(
    columnId: string,
    createCardDto: CreateCardDto,
  ): Promise<CardEntity> {
    // Valida se a coluna existe
    const column = await this.colu
        mnRepository.findOne({,
      
      where: { id: columnId },
    });
    if (!column) {
      throw new NotFoundException(
        `Coluna com ID ${columnId} não foi encontrada`,
      );
    }

    // Valida o título
    if (!createCardDto.title || createCardDto.title.trim() === '') {
      throw new BadRequestException('O título do cartão é obrigatório');
    }

    // Calcula a ordem se não fornecida
    const order = createCardDto.order ?? (await this.getNextOrder(columnId));

    // Cria o cartão
    const card = this.cardRepository.create({
      ...createCardDto,
      columnId,
      order,
    });

    return this.cardRepository.save(card);
  }

  /**
   * Busca todos os cartões de uma coluna
   * @param columnId - ID da coluna
   * @returns Lista de cartões ordenados
   */
  async findByColumn(columnId: str
        ing): Promise<CardEntity[]> {,
      
    // Valida se a coluna existe
    const column = await this.columnRepository.findOne({
      where: { id: columnId },
    });
    if (!column) {
      throw new NotFoundException(
        `Coluna com ID ${columnId} não foi encontrada`,
      );
    }

    return this.cardRepository.find({
      where: { columnId },
      order: { order: 'ASC' },
    });
  }

  /**
   * Busca um cartão específico
   * @param id - ID do cartão
   * @returns O cartão encontrado
   */
  async findOne(id: string): Promise<CardEntity> {
    const card = await this.cardRepository.findOne({ where: { id } });

    if (!card) {
      throw new NotFoundException(`Cartão com ID ${id} não foi encontrado`);
    }

    return card;
  }
** Atualiza um cartão existent * Permite mover o cartão para outra coluna atualizando o columnId
   * @param id - ID do cartão
   * @param updateCardDto - Dados a atualizar
   * @returns O cartão atualizado
   */
  async update(id: string, updateCardDto: UpdateCardDto): Promise<CardEntity> {
    const card = await this.findOne(id);

    // Atualizar validação do título
    if (updateCardDto.title !== undefined) {
      if (updateCardDto.title.trim() === '') {
        throw new BadRequestException('O título do cartão não pode ser vazio');
      }
      card.title = updateCardDto.title;
    }

    // Atualizar descrição
    if (updateCardDto.description !== undefined) {
      card.description = updateCardDto.description;
    }

    // Atualizar ordem
    if (updateCardDto.order !== undefined) {
      card.order = updateCardDto.order;
    }

    // Mover para outra coluna (Drag and drop)
    if (updateCardDto.columnId !== undefined) {
      // Valida se a coluna destino existe
      const newColumn = await this.columnRepository.findOne({
        where: { id: updateCardDto.columnId },
      });
      if (!newColumn) {
        throw new BadRequestException(
          `Coluna com ID ${updateCardDto.columnId} não foi encontrada`,
        );
      }

      card.columnId = updateCardDto.columnId;
      // Recalcula a ordem naowa coluna se não fornecida
      if (updateCardDto.order === undefined) {
        card.order = await this.getNextOrder(updateCardDto.columnId);
      }
    }

    return this.cardRepository.save(card);
  }

  /**
   * Deleta um cartão
   * @param id - ID do cartão
   * @returns Confirmação de deleção
   */
  async delete(id: string): Promise<{ message: string }> {
    const card = await this.findOne(id);

    await this.cardRepository.remove(card);

    return { message: `Cartão ${id} foi deletado com sucesso` };
  }

  /**
   * Obtém a próxima ordem disponível para um cartão em uma coluna
   * @param columnId - ID da coluna
   * @returns O próximo número de ordem
   * @private
   */
  private async getNextOrder(columnId: string): Promise<number> {
    const lastCard = await this.cardRepository.findOne({
      where: { columnId },
      order: { order: 'DESC' },
    });

    return (lastCard?.order ?? -1) + 1;
  }
}
