import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from "@angular/forms";
import { Board, Column, Card } from "../../models/kanban.model";
import { ApiService } from "../../services/api.service";
import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
  CdkDropList,
  CdkDrag,
  CdkDragPlaceholder,
} from "@angular/cdk/drag-drop";
import { ConfirmDialogComponent } from "../confirm-dialog/confirm-dialog.component";

/**
 * Componente Board
 * Exibe o board com colunas e cartões
 * Gerencia drag-and-drop entre colunas
 */
@Component({
  selector: "app-board",
  templateUrl: "./board.component.html",
  styleUrls: ["./board.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, CdkDropList, CdkDrag, CdkDragPlaceholder, ConfirmDialogComponent],
})
export class BoardComponent implements OnInit {
  // Board a ser exibido
  @Input() board!: Board;

  // Evento para voltar à lista
  @Output() back = new EventEmitter<void>();

  // Formulário para nova coluna
  columnForm!: FormGroup;

  // Formulário para novo cartão
  cardForm!: FormGroup;

  // Flag para mostrar/ocultar formulário de coluna
  showColumnForm = false;

  // ID da coluna selecionada para adicionar cartão
  selectedColumnId: string | null = null;

  // Flag de carregamento
  isLoading = false;

  // Mensagem de erro
  errorMessage = "";

  // Controle do dialog de confirmação
  showConfirmDialog = false;
  confirmMessage = "";
  confirmTitle = "";
  confirmAction: (() => void) | null = null;

  // Flag para indicar se um drag está em andamento
  isDragging = false;

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
  ) {
    // Inicializar formulários
    this.columnForm = this.fb.group({
      title: ["", [Validators.required, Validators.minLength(3)]],
    });

    this.cardForm = this.fb.group({
      title: ["", [Validators.required, Validators.minLength(3)]],
      description: [""],
    });
  }

  /**
   * Hook de inicialização
   */
  ngOnInit(): void {
    // Board já é recebido via Input, nada a fazer aqui
  }

  /**
   * Cria uma nova coluna
   */
  createColumn(): void {
    if (this.columnForm.invalid) {
      return;
    }

    const { title } = this.columnForm.value;
    this.isLoading = true;
    this.errorMessage = "";

    this.apiService
      .createColumn(this.board.id, title, this.board.columns.length)
      .subscribe({
        next: (newColumn) => {
          this.board.columns.push(newColumn);
          this.columnForm.reset();
          this.showColumnForm = false;
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage = "Erro ao criar coluna: " + error.message;
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  /**
   * Deleta uma coluna
   * @param columnId - ID da coluna
   */
  deleteColumn(columnId: string): void {
    this.openConfirmDialog(
      "Deletar Coluna",
      "Você tem certeza que deseja deletar esta coluna e todos os seus cartões? Esta ação não pode ser desfeita.",
      () => {
        this.isLoading = true;
        this.errorMessage = "";

        this.apiService.deleteColumn(this.board.id, columnId).subscribe({
          next: () => {
            this.board.columns = this.board.columns.filter(
              (c) => c.id !== columnId,
            );
            this.isLoading = false;
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.errorMessage = "Erro ao deletar coluna: " + error.message;
            this.isLoading = false;
            this.cdr.markForCheck();
          },
        });
      }
    );
  }

  /**
   * Cria um novo cartão em uma coluna
   */
  createCard(): void {
    if (this.cardForm.invalid || !this.selectedColumnId) {
      return;
    }

    const { title, description } = this.cardForm.value;
    this.isLoading = true;
    this.errorMessage = "";

    // Contar cartões existentes na coluna
    const column = this.board.columns.find(
      (c) => c.id === this.selectedColumnId,
    );
    const order = column?.cards.length || 0;

    this.apiService
      .createCard(this.selectedColumnId, title, description, order)
      .subscribe({
        next: (newCard) => {
          const column = this.board.columns.find(
            (c) => c.id === this.selectedColumnId,
          );
          if (column) {
            column.cards.push(newCard);
          }
          this.cardForm.reset();
          this.selectedColumnId = null;
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.errorMessage = "Erro ao criar cartão: " + error.message;
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  /**
   * Deleta um cartão
   * @param columnId - ID da coluna
   * @param cardId - ID do cartão
   */
  deleteCard(columnId: string, cardId: string): void {
    this.openConfirmDialog(
      "Deletar Cartão",
      "Você tem certeza que deseja deletar este cartão? Esta ação não pode ser desfeita.",
      () => {
        this.isLoading = true;
        this.errorMessage = "";

        this.apiService.deleteCard(columnId, cardId).subscribe({
          next: () => {
            const column = this.board.columns.find((c) => c.id === columnId);
            if (column) {
              column.cards = column.cards.filter((c) => c.id !== cardId);
            }
            this.isLoading = false;
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.errorMessage = "Erro ao deletar cartão: " + error.message;
            this.isLoading = false;
            this.cdr.markForCheck();
          },
        });
      }
    );
  }

  /**
   * Manipula o drag-and-drop de cartões
   * @param event - Evento de drag-and-drop do CDK
   */
  drop(event: CdkDragDrop<Card[]>): void {
    if (event.previousContainer === event.container) {
      // Reordenação dentro da mesma coluna
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
      this.cdr.markForCheck();

      // Atualizar order no backend
      const columnId = event.container.id;
      event.container.data.forEach((card: Card, index: number) => {
        card.order = index;
        this.apiService
          .updateCard(columnId, card.id, { order: index })
          .subscribe({
            error: (error) => {
              console.error("Erro ao atualizar ordem do cartão:", error);
            },
          });
      });
    } else {
      // Transferência entre colunas (drag-and-drop verdadeiro)
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex,
      );
      this.cdr.markForCheck();

      // Atualizar columnId no backend
      const card = event.container.data[event.currentIndex];
      const newColumnId = event.container.id;

      this.apiService
        .updateCard(event.previousContainer.id, card.id, {
          columnId: newColumnId,
          order: event.currentIndex,
        })
        .subscribe({
          error: (error) => {
            console.error("Erro ao mover cartão:", error);
            // Revert: mover de volta se falho (simplificado)
            transferArrayItem(
              event.container.data,
              event.previousContainer.data,
              event.currentIndex,
              event.previousIndex,
            );
            this.cdr.markForCheck();
          },
        });
    }
  }

  /**
   * Chamado quando um drag é iniciado
   * Marca o estado como dragging
   */
  onDragStarted(): void {
    this.isDragging = true;
    this.cdr.markForCheck();
  }

  /**
   * Chamado quando um drag é finalizado
   * Desmarca o estado de dragging
   */
  onDragEnded(): void {
    this.isDragging = false;
    this.cdr.markForCheck();
  }

  /**
   * Alterna a visibilidade do formulário de nova coluna
   */
  toggleColumnForm(): void {
    this.showColumnForm = !this.showColumnForm;
    if (!this.showColumnForm) {
      this.columnForm.reset();
    }
  }

  /**
   * Alterna o formulário de novo cartão para uma coluna
   * @param columnId - ID da coluna
   */
  toggleCardForm(columnId: string): void {
    if (this.selectedColumnId === columnId) {
      this.selectedColumnId = null;
      this.cardForm.reset();
    } else {
      this.selectedColumnId = columnId;
    }
  }

  /**
   * Retorna ao componente pai
   */
  onBack(): void {
    this.back.emit();
  }

  /**
   * Abre o dialogo de confirmação
   * @param title - Título do dialogo
   * @param message - Mensagem de confirmação
   * @param action - Ação a ser executada se confirmado
   */
  openConfirmDialog(title: string, message: string, action: () => void): void {
    this.confirmTitle = title;
    this.confirmMessage = message;
    this.confirmAction = action;
    this.showConfirmDialog = true;
    this.cdr.markForCheck();
  }

  /**
   * Fecha o dialogo de confirmação
   */
  closeConfirmDialog(): void {
    this.showConfirmDialog = false;
    this.confirmAction = null;
    this.cdr.markForCheck();
  }

  /**
   * Confirma a ação do dialogo
   */
  onConfirmAction(): void {
    if (this.confirmAction) {
      this.confirmAction();
    }
    this.closeConfirmDialog();
  }

  /**
   * Getter para conectar no drag-drop do CDK
   * Retorna IDs das colunas para o drop zone
   */
  getColumnIds(): string[] {
    return this.board.columns.map((c) => c.id);
  }

  /**
   * TrackBy para otimizar *ngFor de colunas
   * @param index - Índice do item
   * @param column - Coluna
   * @returns ID da coluna para rastreamento
   */
  trackByColumnId(index: number, column: Column): string {
    return column.id;
  }

  /**
   * TrackBy para otimizar *ngFor de cartões
   * @param index - Índice do item
   * @param card - Cartão
   * @returns ID do cartão para rastreamento
   */
  trackByCardId(index: number, card: Card): string {
    return card.id;
  }
}
