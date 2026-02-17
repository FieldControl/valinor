import { Component, Input, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Card } from '../../models/kanban.model';
import { BoardService } from '../../services/board.service';

/**
 * Componente Card
 * Exibe um cartão individual do kanban
 */
@Component({
  selector: 'app-card',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
})
export class CardComponent implements OnDestroy {
  @Input() card!: Card;
  @Input() columnId!: string;

  private readonly boardService = inject(BoardService);
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  editForm!: FormGroup;
  isEditing = false;

  constructor() {
    this.editForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.editForm.patchValue({
        title: this.card.title,
        description: this.card.description,
      });
    }
  }

  updateCard(): void {
    if (this.editForm.invalid) return;

    const { title, description } = this.editForm.value;
    this.boardService
      .updateCard(this.columnId, this.card.id, {
        ...this.card,
        title,
        description,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.isEditing = false;
        },
        error: (err) => console.error('Erro ao atualizar card:', err),
      });
  }

  deleteCard(): void {
    if (confirm('Tem certeza que deseja deletar este card?')) {
      this.boardService
        .deleteCard(this.columnId, this.card.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          error: (err) => console.error('Erro ao deletar card:', err),
        });
    }
  }

  get formattedDate(): string {
    return new Date(this.card.createdAt).toLocaleDateString('pt-BR');
  }
}
