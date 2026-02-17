import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  inject,
  ChangeDetectorRef,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import { Subject } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { Board } from "../../models/kanban.model";
import { BoardService } from "../../services/board.service";
import { CdkDropList } from "@angular/cdk/drag-drop";
import { ColumnComponent } from "../column/column.component";

/**
 * Componente Board
 * Exibe o board com suas colunas
 * Gerencia criação de colunas
 */
@Component({
  selector: "app-board",
  templateUrl: "./board.component.html",
  styleUrls: ["./board.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CdkDropList, ColumnComponent],
})
export class BoardComponent implements OnInit, OnDestroy {
  @Input() board!: Board;

  private readonly boardService = inject(BoardService);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroy$ = new Subject<void>();

  columnForm!: FormGroup;
  showCreateColumn = false;

  ngOnInit(): void {
    this.initForm();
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
    if (this.columnForm.invalid) return;

    const { title } = this.columnForm.value;
    this.boardService
      .createColumn(title, this.board.columns?.length || 0)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.columnForm.reset();
          this.showCreateColumn = false;
          this.cdr.markForCheck();
        },
        error: (err) => console.error("Erro ao criar coluna:", err),
      });
  }

  trackByColumnId(_index: number, column: any): string {
    return column.id;
  }
}

