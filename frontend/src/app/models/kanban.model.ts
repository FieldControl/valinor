/**
 * Modelo de um Board (Quadro Kanban)
 */
export interface Board {
  id: string;
  title: string;
  description?: string;
  columns: Column[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Modelo de uma Coluna dentro do Board
 */
export interface Column {
  id: string;
  title: string;
  order: number;
  boardId: string;
  cards: Card[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Modelo de um Cartão dentro da Coluna
 */
export interface Card {
  id: string;
  title: string;
  description?: string;
  order: number;
  columnId: string;
  createdAt: Date;
  updatedAt: Date;
}
