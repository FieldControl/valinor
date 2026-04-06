import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from './api.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class AppComponent implements OnInit {
  columns: any[] = [];

  newCardTitle: string = '';
  newColumnTitle: string = '';
  selectedColumnId: string = '';

  editingCardId: string | null = null;
  editingTitle: string = '';

  editingColumnId: string | null = null;
  editingColumnTitle: string = '';

  constructor(
    private api: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  async ngOnInit() {
    await this.refresh();

    if (this.columns.length > 0) {
      this.selectedColumnId = this.columns[0].id;
    }
  }

  async refresh() {
    const data: any = await this.api.getColumns();
    this.columns = (data.getColumns || []).map((col: any) => ({
      ...col,
      cards: col.cards || []
    }));
    this.cdr.detectChanges();
  }

  async addCard() {
    if (!this.newCardTitle || !this.selectedColumnId) return;

    await this.api.createCard(this.newCardTitle, this.selectedColumnId);
    this.newCardTitle = '';
    await this.refresh();
  }

  async addColumn() {
    if (!this.newColumnTitle) return;

    await this.api.createColumn(this.newColumnTitle);
    this.newColumnTitle = '';
    await this.refresh();
  }

  async deleteCard(cardId: string) {
    await this.api.deleteCard(cardId);
    await this.refresh();
  }

  async deleteColumn(columnId: string) {
    await this.api.deleteColumn(columnId);
    await this.refresh();
  }

  startEdit(card: any) {
    this.editingCardId = card.id;
    this.editingTitle = card.title;
  }

  async saveEdit(cardId: string) {
    if (!this.editingTitle.trim()) {
      this.editingCardId = null;
      return;
    }

    await this.api.updateCard(cardId, this.editingTitle);
    this.editingCardId = null;
    this.editingTitle = '';
    await this.refresh();
  }

  startEditColumn(column: any) {
    this.editingColumnId = column.id;
    this.editingColumnTitle = column.title;
  }

  async saveEditColumn(columnId: string) {
    if (!this.editingColumnTitle.trim()) {
      this.editingColumnId = null;
      return;
    }

    await this.api.updateColumn(columnId, this.editingColumnTitle);
    this.editingColumnId = null;
    this.editingColumnTitle = '';
    await this.refresh();
  }
}