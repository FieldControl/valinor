import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { Column } from '../../core/models/models';
import { CommonModule } from '@angular/common';
import { KanbanColumnComponent } from "./kanban-column.component";
import { DragDropModule } from '@angular/cdk/drag-drop';
import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [CommonModule, KanbanColumnComponent,DragDropModule],
  templateUrl: './kanban-board.component.html',
  styleUrls: ['./kanban-board.component.css']
})

export class KanbanBoardComponent implements OnInit {
  columns: Column[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadColumns();
  }

  loadColumns() {
    this.apiService.getColumns().subscribe((columns) => {
      this.columns = columns;
    });
  }

  createColumn() {
    const title = prompt('Digite o nome da coluna:');

    if (!title) return;

    this.apiService.createColumn({ title }).subscribe((newColumn) => {
       this.columns = [...this.columns, newColumn];
       setTimeout(() => {
  this.columns = [...this.columns];
});
    });
  }

  onCardCreated(updatedColumn: Column) {
  this.columns = this.columns.map(col =>
    col.id === updatedColumn.id ? updatedColumn : col
  );
}

    getColumnIds() {
  return this.columns.map(column => column.id.toString());
}

handleDrop(event: CdkDragDrop<any[]>) {

  if (event.previousContainer === event.container) {

    moveItemInArray(
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );

  } else {

    transferArrayItem(
      event.previousContainer.data,
      event.container.data,
      event.previousIndex,
      event.currentIndex
    );

    const movedCard = event.container.data[event.currentIndex];

    //atualizar backend
    this.apiService.updateCardColumn(
      movedCard.id,
      Number(event.container.id)
    ).subscribe();
  }

  //força atualização do estado
  this.columns = [...this.columns];
}

}