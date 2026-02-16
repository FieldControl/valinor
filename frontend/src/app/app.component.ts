import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from "@angular/forms";
import { Board, Column, Card } from "./models/kanban.model";
import { ApiService } from "./services/api.service";
import { BoardComponent } from "./components/board/board.component";
import { ConfirmDialogComponent } from "./components/confirm-dialog/confirm-dialog.component";

/**
 * Componente raiz da aplicação
 * Gerencia o estado global do Kanban
 * Utiliza ChangeDetectionStrategy.OnPush para melhor performance
 */
@Component({
  selector: "app-root",
  templateUrl: "./app.component.html",
  styleUrls: ["./app.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, BoardComponent, ConfirmDialogComponent],
})
export class AppComponent implements OnInit {
  // Lista de boards
  boards: Board[] = [];

  // Board selecionado para exibir
  selectedBoard: Board | null = null;

  // Formulário para criar novo board
  boardForm!: FormGroup;

  // Flag para mostrar/ocultar formulário
  showBoardForm = false;

  // Flag de carregamento
  isLoading = false;

  // Mensagem de erro
  errorMessage = "";

  // Controle do dialog de confirmação
  showConfirmDialog = false;
  confirmMessage = "";
  confirmTitle = "";
  confirmAction: (() => void) | null = null;

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
  ) {
    // Inicializar formulário
    this.boardForm = this.fb.group({
      title: ["", [Validators.required, Validators.minLength(3)]],
      description: [""],
    });
  }

  /**
   * Hook de inicialização
   * Carrega todos os boards ao iniciar a aplicação
   */
  ngOnInit(): void {
    this.loadBoards();
  }

  /**
   * Carrega todos os boards da API
   */
  loadBoards(): void {
    this.isLoading = true;
    this.errorMessage = "";

    this.apiService.getBoards().subscribe({
      next: (boards) => {
        this.boards = boards;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = "Erro ao carregar boards: " + error.message;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Seleciona um board para exibir
   * Carrega o board completo com suas colunas e cartões
   * @param boardId - ID do board a selecionar
   */
  selectBoard(boardId: string): void {
    this.isLoading = true;
    this.errorMessage = "";

    this.apiService.getBoard(boardId).subscribe({
      next: (board) => {
        this.selectedBoard = board;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = "Erro ao carregar board: " + error.message;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Cria um novo board
   */
  createBoard(): void {
    if (this.boardForm.invalid) {
      return;
    }

    const { title, description } = this.boardForm.value;
    this.isLoading = true;
    this.errorMessage = "";

    this.apiService.createBoard(title, description).subscribe({
      next: (newBoard) => {
        this.boards.push(newBoard);
        this.boardForm.reset();
        this.showBoardForm = false;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.errorMessage = "Erro ao criar board: " + error.message;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  /**
   * Deleta um board
   * @param boardId - ID do board a deletar
   */
  deleteBoard(boardId: string): void {
    this.openConfirmDialog(
      "Deletar Board",
      "Você tem certeza que deseja deletar este board? Todos os cartões e colunas também serão deletados. Esta ação não pode ser desfeita.",
      () => {
        this.isLoading = true;
        this.errorMessage = "";

        this.apiService.deleteBoard(boardId).subscribe({
          next: () => {
            this.boards = this.boards.filter((b) => b.id !== boardId);
            if (this.selectedBoard?.id === boardId) {
              this.selectedBoard = null;
            }
            this.isLoading = false;
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.errorMessage = "Erro ao deletar board: " + error.message;
            this.isLoading = false;
            this.cdr.markForCheck();
          },
        });
      }
    );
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
   * Alterna a visibilidade do formulário de novo board
   */
  toggleBoardForm(): void {
    this.showBoardForm = !this.showBoardForm;
    if (!this.showBoardForm) {
      this.boardForm.reset();
    }
  }

  /**
   * Fecha o board selecionado
   */
  closeBoard(): void {
    this.selectedBoard = null;
  }
}
