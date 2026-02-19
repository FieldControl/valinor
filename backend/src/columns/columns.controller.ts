import { Controller, Get, Post, Body } from '@nestjs/common';
import { ColumnsService } from './columns.service';

@Controller('columns')
export class ColumnsController {
  constructor(private readonly columnsService: ColumnsService) {}

  @Post()
  create(@Body('title') title: string) {
    return this.columnsService.create(title);
  }

  @Get()
  findAll() {
    return this.columnsService.findAll();
  }
}
