import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ColumnsModule } from './columns/columns.module';
import { CardsModule } from './cards/cards.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'kanban.sqlite',
      autoLoadEntities: true, // 👈 TROQUE PARA ISSO
      synchronize: true,
    }),
    ColumnsModule,
    CardsModule,
  ],
})
export class AppModule {}
