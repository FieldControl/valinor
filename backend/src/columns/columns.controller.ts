import { Controller, Get, Post, Body, Patch, Param } from '@nestjs/common';
import { ColumnsService } from './columns.service';
import { Delete } from '@nestjs/common';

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

  @Patch(':id')
  update(@Param('id') id: string, @Body('title') title: string) {
    return this.columnsService.update(Number(id), title);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.columnsService.remove(Number(id));
  }
}
