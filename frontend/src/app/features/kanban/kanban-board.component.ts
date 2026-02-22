import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { Column } from './models';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-kanban-board',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kanban-board.component.html',
})
export class KanbanBoardComponent implements OnInit {
  columns: Column[] = [];

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.apiService.getColumns().subscribe((data) => {
      this.columns = data;
      console.log(data);
    });
  }
}