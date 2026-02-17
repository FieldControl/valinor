import { IsString, IsOptional, IsUUID } from 'class-validator';

export class CreateBoardDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateBoardDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class BoardResponseDto {
  id: string;
  title: string;
  description?: string;
  columns: any[];
  createdAt: Date;
  updatedAt: Date;
}
