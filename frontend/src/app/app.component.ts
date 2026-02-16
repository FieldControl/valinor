import { Component, OnInit, ChangeDetectionStrategy } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from "@angular/forms";
import { Board, Column, Card } from "./models/kanban.model";
import { ApiService } from "./services/api.service";
import { BoardComponent } from "./components/board/board.component";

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
  imports: [CommonModule, ReactiveFormsModule, FormsModule, BoardComponent],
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

  constructor(
    private apiService: ApiService,
    private fb: FormBuilder,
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
      },
      error: (error) => {
        this.errorMessage = "Erro ao carregar boards: " + error.message;
        this.isLoading = false;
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
      },
      error: (error) => {
        this.errorMessage = "Erro ao carregar board: " + error.message;
        this.isLoading = false;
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
      },
      error: (error) => {
        this.errorMessage = "Erro ao criar board: " + error.message;
        this.isLoading = false;
      },
    });
  }

  /**
   * Deleta um board
   * @param boardId - ID do board a deletar
   */
  deleteBoard(boardId: string): void {
    if (!confirm("Tem certeza que deseja deletar este board?")) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = "";

    this.apiService.deleteBoard(boardId).subscribe({
      next: () => {
        this.boards = this.boards.filter((b) => b.id !== boardId);
        if (this.selectedBoard?.id === boardId) {
          this.selectedBoard = null;
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = "Erro ao deletar board: " + error.message;
        this.isLoading = false;
      },
    });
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
