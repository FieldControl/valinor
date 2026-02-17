import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { BehaviorSubject, Observable } from 'rxjs';
import { Board, Column, Card } from '../models/kanban.model';
import { environment } from '../../environments/environment';

/**
 * Serviço de Socket.io para sincronização em tempo real
 * Gerencia a conexão com o servidor WebSocket
 * Emite eventos para componentes via observables
 */
@Injectable({
  providedIn: 'root',
})
export class SocketService {
  private socket!: Socket;
  private isConnected$ = new BehaviorSubject<boolean>(false);

  // Observables para eventos de Board
  private boardCreated$ = new BehaviorSubject<Board | null>(null);
  private boardUpdated$ = new BehaviorSubject<Board | null>(null);
  private boardDeleted$ = new BehaviorSubject<{ id: string } | null>(null);

  // Observables para eventos de Column
  private columnCreated$ = new BehaviorSubject<Column | null>(null);
  private columnUpdated$ = new BehaviorSubject<Column | null>(null);
  private columnDeleted$ = new BehaviorSubject<{ id: string } | null>(null);

  // Observables para eventos de Card
  private cardCreated$ = new BehaviorSubject<Card | null>(null);
  private cardUpdated$ = new BehaviorSubject<Card | null>(null);
  private cardMoved$ = new BehaviorSubject<Card | null>(null);
  private cardDeleted$ = new BehaviorSubject<{ id: string } | null>(null);

  constructor() {
    this.initializeSocket();
  }

  /**
   * Inicializa a conexão com o servidor Socket.io
   */
  private initializeSocket(): void {
    const socketUrl = environment.apiUrl.replace('/api', '');

    this.socket = io(socketUrl, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
      transports: ['websocket', 'polling'],
    });

    this.setupEventListeners();
  }

  /**
   * Configura os listeners para todos os eventos do servidor
   */
  private setupEventListeners(): void {
    // Eventos de conexão
    this.socket.on('connect', () => {
      console.log('[Socket.io] Conectado ao servidor');
      this.isConnected$.next(true);
    });

    this.socket.on('disconnect', () => {
      console.log('[Socket.io] Desconectado do servidor');
      this.isConnected$.next(false);
    });

    this.socket.on('connect_error', (error: any) => {
      console.error('[Socket.io] Erro de conexão:', error);
    });

    // Eventos de Board
    this.socket.on('board:created', (data: Board) => {
      console.log('[Socket.io] Board criado:', data);
      this.boardCreated$.next(data);
    });

    this.socket.on('board:updated', (data: Board) => {
      console.log('[Socket.io] Board atualizado:', data);
      this.boardUpdated$.next(data);
    });

    this.socket.on('board:deleted', (data: { id: string }) => {
      console.log('[Socket.io] Board deletado:', data);
      this.boardDeleted$.next(data);
    });

    // Eventos de Column
    this.socket.on('column:created', (data: Column) => {
      console.log('[Socket.io] Column criada:', data);
      this.columnCreated$.next(data);
    });

    this.socket.on('column:updated', (data: Column) => {
      console.log('[Socket.io] Column atualizada:', data);
      this.columnUpdated$.next(data);
    });

    this.socket.on('column:deleted', (data: { id: string }) => {
      console.log('[Socket.io] Column deletada:', data);
      this.columnDeleted$.next(data);
    });

    // Eventos de Card
    this.socket.on('card:created', (data: Card) => {
      console.log('[Socket.io] Card criado:', data);
      this.cardCreated$.next(data);
    });

    this.socket.on('card:updated', (data: Card) => {
      console.log('[Socket.io] Card atualizado:', data);
      this.cardUpdated$.next(data);
    });

    this.socket.on('card:moved', (data: Card) => {
      console.log('[Socket.io] Card movido:', data);
      this.cardMoved$.next(data);
    });

    this.socket.on('card:deleted', (data: { id: string }) => {
      console.log('[Socket.io] Card deletado:', data);
      this.cardDeleted$.next(data);
    });
  }

  // ===== Public Methods =====

  /**
   * Obtém observable de status de conexão
   */
  getConnectionStatus(): Observable<boolean> {
    return this.isConnected$.asObservable();
  }

  /**
   * Observa eventos de board criado
   */
  onBoardCreated(): Observable<Board | null> {
    return this.boardCreated$.asObservable();
  }

  /**
   * Observa eventos de board atualizado
   */
  onBoardUpdated(): Observable<Board | null> {
    return this.boardUpdated$.asObservable();
  }

  /**
   * Observa eventos de board deletado
   */
  onBoardDeleted(): Observable<{ id: string } | null> {
    return this.boardDeleted$.asObservable();
  }

  /**
   * Observa eventos de column criada
   */
  onColumnCreated(): Observable<Column | null> {
    return this.columnCreated$.asObservable();
  }

  /**
   * Observa eventos de column atualizada
   */
  onColumnUpdated(): Observable<Column | null> {
    return this.columnUpdated$.asObservable();
  }

  /**
   * Observa eventos de column deletada
   */
  onColumnDeleted(): Observable<{ id: string } | null> {
    return this.columnDeleted$.asObservable();
  }

  /**
   * Observa eventos de card criado
   */
  onCardCreated(): Observable<Card | null> {
    return this.cardCreated$.asObservable();
  }

  /**
   * Observa eventos de card atualizado
   */
  onCardUpdated(): Observable<Card | null> {
    return this.cardUpdated$.asObservable();
  }

  /**
   * Observa eventos de card movido
   */
  onCardMoved(): Observable<Card | null> {
    return this.cardMoved$.asObservable();
  }

  /**
   * Observa eventos de card deletado
   */
  onCardDeleted(): Observable<{ id: string } | null> {
    return this.cardDeleted$.asObservable();
  }

  /**
   * Desconecta do servidor Socket.io
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  /**
   * Reconecta ao servidor Socket.io
   */
  reconnect(): void {
    if (this.socket) {
      this.socket.connect();
    }
  }
}
