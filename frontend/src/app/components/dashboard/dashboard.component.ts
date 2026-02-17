import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Board } from '../../models/kanban.model';
import { BoardService } from '../../services/board.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { BoardComponent } from '../board/board.component';

/**
 * Componente Dashboard
 * Lista todos os boards e permite criar novos boards
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, BoardComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit, OnDestroy {
  private readonly boardService = inject(BoardService);
  private readonly confirmDialogService = inject(ConfirmDialogService);
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  boards$ = this.boardService.boards$;
  selectedBoard$ = this.boardService.selectedBoard$;
  loading$ = this.boardService.loading$;
  error$ = this.boardService.error$;

  boardForm!: FormGroup;
  showCreateForm = false;

  ngOnInit(): void {
    this.initForm();
    this.boardService.loadBoards();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForm(): void {
    this.boardForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
    });
  }

  selectBoard(board: Board): void {
    this.boardService.selectBoard(board.id);
  }

  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.boardForm.reset();
    }
  }

  createBoard(): void {
    if (this.boardForm.invalid) return;

    const { title, description } = this.boardForm.value;
    this.boardService
      .createBoard(title, description)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (newBoard) => {
          console.log('[Dashboard] Novo board criado:', newBoard);
          this.boardForm.reset();
          this.showCreateForm = false;
          // Selecionar automaticamente o novo board
          this.boardService.selectBoard(newBoard.id);
        },
        error: (err) => console.error('Erro ao criar board:', err),
      });
  }

  deleteBoard(boardId: string, event: Event): void {
    event.stopPropagation();
    this.confirmDialogService.open(
      {
        title: 'Deletar Board',
        message: 'Tem certeza que deseja deletar este board? Todas as colunas e cartões serão deletados. Esta ação não pode ser desfeita.',
        confirmText: 'Deletar',
        cancelText: 'Cancelar',
      },
      () => {
        this.boardService
          .deleteBoard(boardId)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            error: (err) => console.error('Erro ao deletar board:', err),
          });
      },
    );
  }

  deselectBoard(): void {
    console.log('[Dashboard] Desseleccionando board');
    this.boardService.deselectBoard();
  }

  clearError(): void {
    this.boardService.clearError();
  }

  /**
   * Conta o total de cards em um board
   */
  getTotalCards(board: Board): number {
    if (!board || !board.columns) return 0;
    return board.columns.reduce((total, column) => {
      return total + (column.cards?.length || 0);
    }, 0);
  }

  trackByBoardId(_index: number, board: Board): string {
    return board.id;
  }
}
