import { IsString, IsOptional, IsNumber } from 'class-validator';

/**
 * DTO para criar um novo cartão
 */
export class CreateCardDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  order?: number;
}

/**
 * DTO para atualizar um cartão existente
 */
export class UpdateCardDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  order?: number;

  @IsOptional()
  @IsString()
  columnId?: string;
}

/**
 * DTO de resposta para cartão
 */
export class CardResponseDto {
  id: string;
  title: string;
  description?: string;
  order: number;
  columnId: string;
  createdAt: Date;
  updatedAt: Date;
}
