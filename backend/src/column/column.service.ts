import { Injectable } from '@nestjs/common';
import { Column } from './column.model';

@Injectable()
export class ColumnService {
  private columns: Column[] = [];

  findAll(): Column[] {
    return this.columns;
  }

  create(title: string): Column {
    const newColumn: Column = {
      id: crypto.randomUUID(),
      title,
    };

    this.columns.push(newColumn);
    return newColumn;
  }
  delete(id: string): boolean {
  const index = this.columns.findIndex(col => col.id === id);
  if (index === -1) return false;

  this.columns.splice(index, 1);
  return true;
  }
  update(id: string, title: string) {
  const column = this.columns.find(c => c.id === id);
  if (!column) return null;

  column.title = title;
  return column;
  }
}