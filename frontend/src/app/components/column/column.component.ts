import { Component, Input, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Column } from '../../models/kanban.model';
import { BoardService } from '../../services/board.service';
import { CardComponent } from '../card/card.component';

/**
 * Componente Column
 * Exibe uma coluna do kanban com seus cartões
 */
@Component({
  selector: 'app-column',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CardComponent],
  templateUrl: './column.component.html',
  styleUrls: ['./column.component.scss'],
})
export class ColumnComponent implements OnDestroy {
  @Input() column!: Column;

  private readonly boardService = inject(BoardService);
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  cardForm!: FormGroup;
  showCreateCard = false;
  editingColumn = false;
  editForm!: FormGroup;

  constructor() {
    this.initForms();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForms(): void {
    this.cardForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
    });

    this.editForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
    });
  }

  toggleCreateCard(): void {
    this.showCreateCard = !this.showCreateCard;
    if (!this.showCreateCard) {
      this.cardForm.reset();
    }
  }

  createCard(): void {
    if (this.cardForm.invalid) return;

    const { title, description } = this.cardForm.value;
    this.boardService
      .createCard(this.column.id, title, description)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.cardForm.reset();
          this.showCreateCard = false;
        },
        error: (err) => console.error('Erro ao criar card:', err),
      });
  }

  toggleEditColumn(): void {
    this.editingColumn = !this.editingColumn;
    if (this.editingColumn) {
      this.editForm.patchValue({ title: this.column.title });
    }
  }

  updateColumn(): void {
    if (this.editForm.invalid) return;

    const { title } = this.editForm.value;
    this.boardService
      .updateColumn(this.column.id, title)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.editingColumn = false;
        },
        error: (err) => console.error('Erro ao atualizar coluna:', err),
      });
  }

  deleteColumn(): void {
    if (confirm('Tem certeza que deseja deletar esta coluna? Todos os cards serão deletados.')) {
      this.boardService
        .deleteColumn(this.column.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          error: (err) => console.error('Erro ao deletar coluna:', err),
        });
    }
  }
}
