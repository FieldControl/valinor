import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Board, Column, Card } from '../models/kanban.model';
import { ApiService } from './api.service';
import { SocketService } from './socket.service';

/**
 * Serviço de Negócio para Boards
 * Gerencia estado e lógica de negócio para Kanban
 * Utiliza BehaviorSubject para reatividade
 */
@Injectable({
  providedIn: 'root',
})
export class BoardService {
  private readonly apiService = inject(ApiService);
  private readonly socketService = inject(SocketService);

  // Estado local dos boards
  private boardsSubject = new BehaviorSubject<Board[]>([]);
  public boards$ = this.boardsSubject.asObservable();

  // Estado do board selecionado
  private selectedBoardSubject = new BehaviorSubject<Board | null>(null);
  public selectedBoard$ = this.selectedBoardSubject.asObservable();

  // Estado de carregamento
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable();

  // Estado de erro
  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$ = this.errorSubject.asObservable();

  constructor() {
    this.initializeSocketListeners();
  }

  /**
   * Inicializa listeners para eventos do Socket.io
   */
  private initializeSocketListeners(): void {
    // Listeners para Board
    this.socketService.onBoardCreated().subscribe((board) => {
      if (board) {
        const currentBoards = this.boardsSubject.value;
        this.boardsSubject.next([...currentBoards, board]);
      }
    });

    this.socketService.onBoardUpdated().subscribe((board) => {
      if (board) {
        const currentBoards = this.boardsSubject.value;
        const index = currentBoards.findIndex((b) => b.id === board.id);
        if (index !== -1) {
          currentBoards[index] = board;
          this.boardsSubject.next([...currentBoards]);
        }
        if (this.selectedBoardSubject.value?.id === board.id) {
          this.selectedBoardSubject.next(board);
        }
      }
    });

    this.socketService.onBoardDeleted().subscribe((data) => {
      if (data) {
        const currentBoards = this.boardsSubject.value.filter(
          (b) => b.id !== data.id
        );
        this.boardsSubject.next(currentBoards);
        if (this.selectedBoardSubject.value?.id === data.id) {
          this.selectedBoardSubject.next(null);
        }
      }
    });

    // Listeners para Column
    this.socketService.onColumnCreated().subscribe((column) => {
      if (column && this.selectedBoardSubject.value) {
        const board = this.selectedBoardSubject.value;
        if (!board.columns) board.columns = [];
        board.columns.push(column);
        this.selectedBoardSubject.next({ ...board });
      }
    });

    this.socketService.onColumnUpdated().subscribe((column) => {
      if (column && this.selectedBoardSubject.value) {
        const board = this.selectedBoardSubject.value;
        const index = board.columns?.findIndex((c) => c.id === column.id) ?? -1;
        if (index !== -1 && board.columns) {
          board.columns[index] = column;
          this.selectedBoardSubject.next({ ...board });
        }
      }
    });

    this.socketService.onColumnDeleted().subscribe((data) => {
      if (data && this.selectedBoardSubject.value) {
        const board = this.selectedBoardSubject.value;
        board.columns = board.columns?.filter((c) => c.id !== data.id) ?? [];
        this.selectedBoardSubject.next({ ...board });
      }
    });

    // Listeners para Card
    this.socketService.onCardCreated().subscribe((card) => {
      if (card && this.selectedBoardSubject.value) {
        const board = this.selectedBoardSubject.value;
        const column = board.columns?.find((c) => c.id === card.columnId);
        if (column) {
          if (!column.cards) column.cards = [];
          column.cards.push(card);
          this.selectedBoardSubject.next({ ...board });
        }
      }
    });

    this.socketService.onCardUpdated().subscribe((card) => {
      if (card && this.selectedBoardSubject.value) {
        const board = this.selectedBoardSubject.value;
        const column = board.columns?.find((c) => c.id === card.columnId);
        if (column) {
          const index = column.cards?.findIndex((c) => c.id === card.id) ?? -1;
          if (index !== -1 && column.cards) {
            column.cards[index] = card;
            this.selectedBoardSubject.next({ ...board });
          }
        }
      }
    });

    this.socketService.onCardMoved().subscribe((card) => {
      if (card && this.selectedBoardSubject.value) {
        const board = this.selectedBoardSubject.value;
        // Remove card from old column
        board.columns?.forEach((col) => {
          col.cards = col.cards?.filter((c) => c.id !== card.id) ?? [];
        });
        // Add card to new column
        const newColumn = board.columns?.find((c) => c.id === card.columnId);
        if (newColumn) {
          if (!newColumn.cards) newColumn.cards = [];
          newColumn.cards.push(card);
        }
        this.selectedBoardSubject.next({ ...board });
      }
    });

    this.socketService.onCardDeleted().subscribe((data) => {
      if (data && this.selectedBoardSubject.value) {
        const board = this.selectedBoardSubject.value;
        board.columns?.forEach((col) => {
          col.cards = col.cards?.filter((c) => c.id !== data.id) ?? [];
        });
        this.selectedBoardSubject.next({ ...board });
      }
    });
  }

  // ===== BOARDS =====

  /**
   * Carrega todos os boards
   */
  loadBoards(): void {
    this.loadingSubject.next(true);
    this.apiService
      .getBoards()
      .pipe(
        tap((boards) => {
          this.boardsSubject.next(boards);
          this.errorSubject.next(null);
          this.loadingSubject.next(false);
        }),
        catchError((error) => {
          this.errorSubject.next('Erro ao carregar boards');
          this.loadingSubject.next(false);
          throw error;
        }),
      )
      .subscribe({
        error: () => {} // Erro já foi tratado pelo catchError
      });
  }

  /**
   * Seleciona um board por ID e carrega dados completos
   */
  selectBoard(boardId: string): void {
    console.log('[BoardService] selectBoard chamado com ID:', boardId);
    this.loadingSubject.next(true);
    this.apiService
      .getBoard(boardId)
      .pipe(
        tap((board) => {
          console.log('[BoardService] Board carregado:', board);
          this.selectedBoardSubject.next(board);
          this.errorSubject.next(null);
          this.loadingSubject.next(false);
        }),
        catchError((error) => {
          console.error('[BoardService] Erro ao carregar board:', error);
          this.errorSubject.next('Erro ao carregar board');
          this.loadingSubject.next(false);
          throw error;
        }),
      )
      .subscribe({
        error: () => {} // Erro já foi tratado pelo catchError
      });
  }

  /**
   * Desseleciona o board atual
   */
  deselectBoard(): void {
    this.selectedBoardSubject.next(null);
  }

  /**
   * Cria um novo board
   */
  createBoard(title: string, description?: string): Observable<Board> {
    this.loadingSubject.next(true);
    return this.apiService.createBoard(title, description).pipe(
      tap((board) => {
        // Recarrega todos os boards para garantir sync
        this.loadBoards();
        this.errorSubject.next(null);
        // Não desativa loading aqui porque loadBoards também vai fazer isso
      }),
      catchError((error) => {
        this.errorSubject.next('Erro ao criar board');
        this.loadingSubject.next(false);
        throw error;
      }),
    );
  }

  /**
   * Atualiza um board
   */
  updateBoard(
    boardId: string,
    title?: string,
    description?: string,
  ): Observable<Board> {
    this.loadingSubject.next(true);
    return this.apiService.updateBoard(boardId, title, description).pipe(
      tap((updatedBoard) => {
        const boards = this.boardsSubject.value;
        const index = boards.findIndex((b) => b.id === boardId);
        if (index !== -1) {
          boards[index] = updatedBoard;
          this.boardsSubject.next([...boards]);
        }
        if (this.selectedBoardSubject.value?.id === boardId) {
          this.selectedBoardSubject.next(updatedBoard);
        }
        this.errorSubject.next(null);
        this.loadingSubject.next(false);
      }),
      catchError((error) => {
        this.errorSubject.next('Erro ao atualizar board');
        this.loadingSubject.next(false);
        throw error;
      }),
    );
  }

  /**
   * Deleta um board
   */
  deleteBoard(boardId: string): Observable<{ message: string }> {
    this.loadingSubject.next(true);
    return this.apiService.deleteBoard(boardId).pipe(
      tap(() => {
        const boards = this.boardsSubject.value.filter((b) => b.id !== boardId);
        this.boardsSubject.next(boards);
        if (this.selectedBoardSubject.value?.id === boardId) {
          this.selectedBoardSubject.next(null);
        }
        this.errorSubject.next(null);
        this.loadingSubject.next(false);
      }),
      catchError((error) => {
        this.errorSubject.next('Erro ao deletar board');
        this.loadingSubject.next(false);
        throw error;
      }),
    );
  }

  // ===== COLUMNS =====

  /**
   * Cria uma coluna no board selecionado
   */
  createColumn(title: string, order?: number): Observable<Column> {
    const board = this.selectedBoardSubject.value;
    console.log('[BoardService] createColumn chamado com title:', title);
    console.log('[BoardService] Board selecionado:', board);
    
    if (!board) {
      console.error('[BoardService] Nenhum board selecionado!');
      throw new Error('Nenhum board selecionado');
    }

    console.log('[BoardService] Criando coluna no board ID:', board.id);
    return this.apiService.createColumn(board.id, title, order).pipe(
      tap((column) => {
        console.log('[BoardService] Coluna criada com sucesso:', column);
        board.columns.push(column);
        this.selectedBoardSubject.next({ ...board });
        this.errorSubject.next(null);
      }),
      catchError((error) => {
        console.error('[BoardService] Erro ao criar coluna:', error);
        this.errorSubject.next('Erro ao criar coluna');
        throw error;
      }),
    );
  }

  /**
   * Atualiza uma coluna
   */
  updateColumn(
    columnId: string,
    title?: string,
    order?: number,
  ): Observable<Column> {
    const board = this.selectedBoardSubject.value;
    if (!board) {
      throw new Error('Nenhum board selecionado');
    }

    return this.apiService
      .updateColumn(board.id, columnId, title, order)
      .pipe(
        tap((updatedColumn) => {
          const columnIndex = board.columns.findIndex((c) => c.id === columnId);
          if (columnIndex !== -1) {
            board.columns[columnIndex] = updatedColumn;
            this.selectedBoardSubject.next({ ...board });
          }
          this.errorSubject.next(null);
        }),
        catchError((error) => {
          this.errorSubject.next('Erro ao atualizar coluna');
          throw error;
        }),
      );
  }

  /**
   * Deleta uma coluna
   */
  deleteColumn(columnId: string): Observable<{ message: string }> {
    const board = this.selectedBoardSubject.value;
    if (!board) {
      throw new Error('Nenhum board selecionado');
    }

    return this.apiService.deleteColumn(board.id, columnId).pipe(
      tap(() => {
        board.columns = board.columns.filter((c) => c.id !== columnId);
        this.selectedBoardSubject.next({ ...board });
        this.errorSubject.next(null);
      }),
      catchError((error) => {
        this.errorSubject.next('Erro ao deletar coluna');
        throw error;
      }),
    );
  }

  // ===== CARDS =====

  /**
   * Cria um card em uma coluna
   */
  createCard(
    columnId: string,
    title: string,
    description?: string,
    order?: number
  ): Observable<Card> {
    return this.apiService.createCard(columnId, title, description, order).pipe(
      tap((card) => {
        const board = this.selectedBoardSubject.value;
        if (board) {
          const column = board.columns.find((c) => c.id === columnId);
          if (column) {
            column.cards.push(card);
            this.selectedBoardSubject.next({ ...board });
          }
        }
        this.errorSubject.next(null);
      }),
      catchError((error) => {
        this.errorSubject.next('Erro ao criar card');
        throw error;
      }),
    );
  }

  /**
   * Atualiza um card
   */
  updateCard(
    columnId: string,
    cardId: string,
    updates: Partial<Card>,
  ): Observable<Card> {
    return this.apiService.updateCard(columnId, cardId, updates).pipe(
      tap((updatedCard) => {
        const board = this.selectedBoardSubject.value;
        if (board) {
          const column = board.columns.find((c) => c.id === columnId);
          if (column) {
            const cardIndex = column.cards.findIndex((ca) => ca.id === cardId);
            if (cardIndex !== -1) {
              column.cards[cardIndex] = updatedCard;
              this.selectedBoardSubject.next({ ...board });
            }
          }
        }
        this.errorSubject.next(null);
      }),
      catchError((error) => {
        this.errorSubject.next('Erro ao atualizar card');
        throw error;
      }),
    );
  }

  /**
   * Deleta um card
   */
  deleteCard(columnId: string, cardId: string): Observable<{ message: string }> {
    return this.apiService.deleteCard(columnId, cardId).pipe(
      tap(() => {
        const board = this.selectedBoardSubject.value;
        if (board) {
          const column = board.columns.find((c) => c.id === columnId);
          if (column) {
            column.cards = column.cards.filter((c) => c.id !== cardId);
            this.selectedBoardSubject.next({ ...board });
          }
        }
        this.errorSubject.next(null);
      }),
      catchError((error) => {
        this.errorSubject.next('Erro ao deletar card');
        throw error;
      }),
    );
  }

  /**
   * Move um card para outra coluna
   */
  moveCard(
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
    newOrder?: number,
  ): Observable<Card> {
    const board = this.selectedBoardSubject.value;
    if (!board) {
      throw new Error('Nenhum board selecionado');
    }

    return this.apiService.updateCard(toColumnId, cardId, {
      columnId: toColumnId,
      order: newOrder,
    } as any).pipe(
      tap((updatedCard) => {
        // Remove da coluna anterior
        const fromColumn = board.columns.find((c) => c.id === fromColumnId);
        if (fromColumn) {
          fromColumn.cards = fromColumn.cards.filter((c) => c.id !== cardId);
        }

        // Adiciona na nova coluna (se não estiver já lá)
        const toColumn = board.columns.find((c) => c.id === toColumnId);
        if (toColumn) {
          const cardAlreadyExists = toColumn.cards.find((c) => c.id === cardId);
          if (!cardAlreadyExists) {
            toColumn.cards.push(updatedCard);
          }
          this.selectedBoardSubject.next({ ...board });
        }

        this.errorSubject.next(null);
      }),
      catchError((error) => {
        this.errorSubject.next('Erro ao mover card');
        throw error;
      }),
    );
  }

  /**
   * Limpa o estado de erro
   */
  clearError(): void {
    this.errorSubject.next(null);
  }
}
