import { IsString, IsOptional, IsNumber, IsUUID } from 'class-validator';

/**
 * DTO para criar uma nova coluna
 */
export class CreateColumnDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsNumber()
  order?: number;
}

/**
 * DTO para atualizar uma coluna existente
 */
export class UpdateColumnDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsNumber()
  order?: number;
}

/**
 * DTO de resposta para coluna
 */
export class ColumnResponseDto {
  id: string;
  title: string;
  order: number;
  boardId: string;
  cards: any[];
  createdAt: Date;
  updatedAt: Date;
}
