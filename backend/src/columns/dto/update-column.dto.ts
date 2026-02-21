import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class UpdateColumnDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  title?: string;
}
