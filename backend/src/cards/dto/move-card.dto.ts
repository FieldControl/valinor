import { IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class MoveCardDto {
  @Type(() => Number)
  @IsNumber()
  columnId: number;
}
