import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  inject,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import { Subject, Observable } from "rxjs";
import { takeUntil, map } from "rxjs/operators";
import { Board } from "../../models/kanban.model";
import { BoardService } from "../../services/board.service";
import { ColumnComponent } from "../column/column.component";

/**
 * Componente Board
 * Exibe o board com suas colunas
 * Gerencia criação de colunas
 */
@Component({
  selector: "app-board",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ColumnComponent],
  templateUrl: "./board.component.html",
  styleUrls: ["./board.component.scss"],
})
export class BoardComponent implements OnInit, OnDestroy {
  @Input() set board(value: Board | null) {
    if (value) {
      this.currentBoard = value;
    }
  }
  @Output() back = new EventEmitter<void>();

  private readonly boardService = inject(BoardService);
  private readonly fb = inject(FormBuilder);
  private readonly destroy$ = new Subject<void>();

  currentBoard: Board | null = null;
  board$ = this.boardService.selectedBoard$;

  /**
   * Observable que emite os IDs das colunas
   * Derivado de board$
   */
  columnIds$ = this.board$.pipe(
    map((board) => board?.columns.map((col) => col.id) || []),
  );

  columnForm!: FormGroup;
  showCreateColumn = false;

  ngOnInit(): void {
    this.initForm();
    console.log('BoardComponent inicializado');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initForm(): void {
    this.columnForm = this.fb.group({
      title: ["", [Validators.required, Validators.minLength(3)]],
    });
  }

  toggleCreateColumn(): void {
    this.showCreateColumn = !this.showCreateColumn;
    if (!this.showCreateColumn) {
      this.columnForm.reset();
    }
  }

  createColumn(): void {
    console.log('[BoardComponent] createColumn chamado');
    console.log('[BoardComponent] Form válido?', this.columnForm.valid);
    if (this.columnForm.invalid) {
      console.warn('[BoardComponent] Form inválido, abortando');
      return;
    }

    const { title } = this.columnForm.value;
    console.log('[BoardComponent] Criando coluna com título:', title);
    this.boardService
      .createColumn(title)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          console.log('[BoardComponent] Coluna criada com sucesso');
          this.columnForm.reset();
          this.showCreateColumn = false;
        },
        error: (err) => {
          console.error("[BoardComponent] Erro ao criar coluna:", err);
        },
      });
  }

  onBack(): void {
    this.back.emit();
  }

  trackByColumnId(_index: number, column: any): string {
    return column.id;
  }
}

