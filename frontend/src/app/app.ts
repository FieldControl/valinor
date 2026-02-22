import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { KanbanBoardComponent } from "./features/kanban/kanban-board.component";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [KanbanBoardComponent],
  template: '<app-kanban-board></app-kanban-board>',
  styleUrl: './app.css'
})

export class App {
  protected readonly title = signal('frontend');
}


