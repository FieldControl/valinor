import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Column } from '../../core/models/models';
import { ApiService } from '../../core/services/api.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-kanban-column',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  templateUrl: './kanban-column.component.html',
  styleUrls: ['./kanban-board.component.css']
})
 export class KanbanColumnComponent {
  
  @Input() column!: Column;
  @Output() cardCreated = new EventEmitter<void>();
  @Input() connectedDropLists: string[] = [];

  newCardTitle = '';
  newCardDescription = '';
  showForm = false; 

  constructor(private apiService: ApiService) {}
testClick() {
  console.log('clicou no botão +');
}
  addCard() {
    if (!this.newCardTitle) return;

    this.apiService.createCard({
      title: this.newCardTitle,
      description: this.newCardDescription,
      columnId: this.column.id
    }).subscribe((newCard) => {

        this.column.cards = [...this.column.cards, newCard];
      this.newCardTitle = '';
      this.newCardDescription = '';
      this.showForm = false; 
      
    });
  }
    @Output() cardDropped = new EventEmitter<any>();

    drop(event: CdkDragDrop<any[]>) {
     this.cardDropped.emit(event);
}

    deleteCard(cardId: number) {
        this.apiService.deleteCard(cardId).subscribe(() => {
            this.cardCreated.emit(); 
  });
}
  
}