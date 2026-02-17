import { Component, Input, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Column } from '../../models/kanban.model';
import { BoardService } from '../../services/board.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { CardComponent } from '../card/card.component';

/**
 * Componente Column
 * Exibe uma coluna do kanban com seus cartões
 */
@Component({
  selector: 'app-column',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DragDropModule, CardComponent],
  templateUrl: './column.component.html',
  styleUrls: ['./column.component.scss'],
})
export class ColumnComponent implements OnDestroy {
  @Input() column!: Column;
  @Input() columnIds: string[] = [];

  private readonly boardService = inject(BoardService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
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
    this.confirmDialogService.open(
      {
        title: 'Deletar Coluna',
        message: `Tem certeza que deseja deletar a coluna "${this.column.title}"? Todos os cartões desta coluna serão deletados. Esta ação não pode ser desfeita.`,
        confirmText: 'Deletar',
        cancelText: 'Cancelar',
      },
      () => {
        this.boardService
          .deleteColumn(this.column.id)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            error: (err) => console.error('Erro ao deletar coluna:', err),
          });
      },
    );
  }

  onDrop(event: CdkDragDrop<any[]>): void {
    console.log('[ColumnComponent] onDrop chamado', {
      previousContainer: event.previousContainer.id,
      container: event.container.id,
      previousIndex: event.previousIndex,
      currentIndex: event.currentIndex,
    });

    if (event.previousContainer === event.container) {
      // Reordenação dentro da mesma coluna
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
      console.log('[ColumnComponent] Card reordenado dentro da mesma coluna');
    } else {
      // Transferência entre colunas
      const card = event.previousContainer.data[event.previousIndex];
      const fromColumnId = event.previousContainer.id || '';
      const toColumnId = event.container.id || '';

      console.log('[ColumnComponent] Movendo card', {
        cardId: card?.id,
        fromColumnId,
        toColumnId,
        toIndex: event.currentIndex,
      });

      // NÃO fazer transferArrayItem aqui, deixar o BoardService fazer tudo
      // para evitar duplicação
      if (card?.id && fromColumnId && toColumnId) {
        this.boardService
          .moveCard(card.id, fromColumnId, toColumnId, event.currentIndex)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              console.log('[ColumnComponent] Card movido com sucesso');
            },
            error: (err) => {
              console.error('[ColumnComponent] Erro ao mover card:', err);
            },
          });
      }
    }
  }
}
