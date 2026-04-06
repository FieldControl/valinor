import { Module } from '@nestjs/common';
import { ColumnService } from './column.service';
import { ColumnResolver } from './column.resolver';
import { CardModule } from '../card/card.module';

@Module({
  imports: [CardModule], 
  providers: [ColumnService, ColumnResolver],
})
export class ColumnModule {}