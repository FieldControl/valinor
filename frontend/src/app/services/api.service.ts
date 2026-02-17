import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { Board, Column, Card } from "../models/kanban.model";
import { environment } from "../../environments/environment";

/**
 * Serviço de API
 * Realiza requisições HTTP para a API do backend
 * Centraliza toda a comunicação com o servidor
 */
@Injectable({
  providedIn: "root",
})
export class ApiService {
  // URL base da API do backend (configurável por environment)
  private apiUrl = environment.apiUrl;

  // Injeta HttpClient usando a função inject() (padrão moderno Angular)
  private readonly http: HttpClient = inject(HttpClient);

  // ===== BOARDS =====

  /**
   * Cria um novo board
   * @param title - Título do board
   * @param description - Descrição do board (opcional)
   * @returns Observable com o board criado
   */
  createBoard(title: string, description?: string): Observable<Board> {
    return this.http.post<Board>(`${this.apiUrl}/boards`, {
      title,
      description,
    });
  }

  /**
   * Obtém todos os boards
   * @returns Observable com lista de boards
   */
  getBoards(): Observable<Board[]> {
    return this.http.get<Board[]>(`${this.apiUrl}/boards`);
  }

  /**
   * Obtém um board específico com todas suas colunas e cartões
   * @param boardId - ID do board
   * @returns Observable com o board completo
   */
  getBoard(boardId: string): Observable<Board> {
    return this.http.get<Board>(`${this.apiUrl}/boards/${boardId}`);
  }

  /**
   * Atualiza um board
   * @param boardId - ID do board
   * @param title - Novo título (opcional)
   * @param description - Nova descrição (opcional)
   * @returns Observable com o board atualizado
   */
  updateBoard(
    boardId: string,
    title?: string,
    description?: string,
  ): Observable<Board> {
    return this.http.patch<Board>(`${this.apiUrl}/boards/${boardId}`, {
      title,
      description,
    });
  }

  /**
   * Deleta um board e todas suas dependências
   * @param boardId - ID do board
   * @returns Observable com mensagem de confirmação
   */
  deleteBoard(boardId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/boards/${boardId}`,
    );
  }

  // ===== COLUMNS =====

  /**
   * Cria uma nova coluna em um board
   * @param boardId - ID do board
   * @param title - Título da coluna
   * @param order - Ordem da coluna (opcional)
   * @returns Observable com a coluna criada
   */
  createColumn(
    boardId: string,
    title: string,
    order?: number,
  ): Observable<Column> {
    return this.http.post<Column>(`${this.apiUrl}/boards/${boardId}/columns`, {
      title,
      order,
    });
  }

  /**
   * Obtém as colunas de um board
   * @param boardId - ID do board
   * @returns Observable com lista de colunas
   */
  getColumns(boardId: string): Observable<Column[]> {
    return this.http.get<Column[]>(`${this.apiUrl}/boards/${boardId}/columns`);
  }

  /**
   * Atualiza uma coluna
   * @param boardId - ID do board
   * @param columnId - ID da coluna
   * @param title - Novo título (opcional)
   * @param order - Novo order (opcional)
   * @returns Observable com a coluna atualizada
   */
  updateColumn(
    boardId: string,
    columnId: string,
    title?: string,
    order?: number,
  ): Observable<Column> {
    return this.http.patch<Column>(
      `${this.apiUrl}/boards/${boardId}/columns/${columnId}`,
      {
        title,
        order,
      },
    );
  }

  /**
   * Deleta uma coluna
   * @param boardId - ID do board
   * @param columnId - ID da coluna
   * @returns Observable com mensagem de confirmação
   */
  deleteColumn(
    boardId: string,
    columnId: string,
  ): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/boards/${boardId}/columns/${columnId}`,
    );
  }

  // ===== CARDS =====

  /**
   * Cria um novo cartão em uma coluna
   * @param columnId - ID da coluna
   * @param title - Título do cartão
   * @param description - Descrição do cartão (opcional)
   * @param order - Ordem do cartão (opcional)
   * @returns Observable com o cartão criado
   */
  createCard(
    columnId: string,
    title: string,
    description?: string,
    order?: number,
  ): Observable<Card> {
    return this.http.post<Card>(`${this.apiUrl}/columns/${columnId}/cards`, {
      title,
      description,
      order,
    });
  }

  /**
   * Obtém os cartões de uma coluna
   * @param columnId - ID da coluna
   * @returns Observable com lista de cartões
   */
  getCards(columnId: string): Observable<Card[]> {
    return this.http.get<Card[]>(`${this.apiUrl}/columns/${columnId}/cards`);
  }

  /**
   * Atualiza um cartão
   * Permite mover para outra coluna via drag-and-drop
   * @param columnId - ID da coluna (atual)
   * @param cardId - ID do cartão
   * @param updates - Dados a atualizar (title, description, columnId para mover)
   * @returns Observable com o cartão atualizado
   */
  updateCard(
    columnId: string,
    cardId: string,
    updates: Partial<Card>,
  ): Observable<Card> {
    return this.http.patch<Card>(
      `${this.apiUrl}/columns/${columnId}/cards/${cardId}`,
      updates,
    );
  }

  /**
   * Deleta um cartão
   * @param columnId - ID da coluna
   * @param cardId - ID do cartão
   * @returns Observable com mensagem de confirmação
   */
  deleteCard(
    columnId: string,
    cardId: string,
  ): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.apiUrl}/columns/${columnId}/cards/${cardId}`,
    );
  }
}
