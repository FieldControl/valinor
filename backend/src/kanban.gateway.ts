import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

/**
 * Gateway WebSocket para sincronização em tempo real
 * Gerencia conexões de clientes e emite eventos de mudanças
 * Implementa o padrão Publisher-Subscriber via Socket.io
 */
@WebSocketGateway({
  cors: {
    origin: '*', // Em produção, usar origem específica
    methods: ['GET', 'POST'],
  },
})
export class KanbanGateway implements OnGatewayConnection, OnGatewayDisconnect {
  // Servidor Socket.io injetado automaticamente
  @WebSocketServer()
  server: Server;

  /**
   * Rastreia clientes conectados
   * Útil para debug e gerenciamento de conexões
   */
  private connectedClients: Set<string> = new Set();

  /**
   * Chamado quando um cliente conecta
   * @param client - Socket do cliente conectado
   */
  handleConnection(client: Socket) {
    this.connectedClients.add(client.id);
    console.log(`[WebSocket] Cliente conectado: ${client.id}`);
    console.log(`[WebSocket] Total de clientes: ${this.connectedClients.size}`);
  }

  /**
   * Chamado quando um cliente desconecta
   * @param client - Socket do cliente desconectado
   */
  handleDisconnect(client: Socket) {
    this.connectedClients.delete(client.id);
    console.log(`[WebSocket] Cliente desconectado: ${client.id}`);
    console.log(`[WebSocket] Total de clientes: ${this.connectedClients.size}`);
  }

  /**
   * Evento: Novo Board criado
   * Emite para todos os clientes exceto o remetente
   * @param data - Dados do board criado
   */
  emitBoardCreated(data: any) {
    this.server.emit('board:created', data);
  }

  /**
   * Evento: Board atualizado
   * @param data - Dados do board atualizado
   */
  emitBoardUpdated(data: any) {
    this.server.emit('board:updated', data);
  }

  /**
   * Evento: Board deletado
   * @param boardId - ID do board deletado
   */
  emitBoardDeleted(boardId: string) {
    this.server.emit('board:deleted', { id: boardId });
  }

  /**
   * Evento: Nova Coluna criada
   * @param data - Dados da coluna criada
   */
  emitColumnCreated(data: any) {
    this.server.emit('column:created', data);
  }

  /**
   * Evento: Coluna atualizada
   * @param data - Dados da coluna atualizada
   */
  emitColumnUpdated(data: any) {
    this.server.emit('column:updated', data);
  }

  /**
   * Evento: Coluna deletada
   * @param columnId - ID da coluna deletada
   */
  emitColumnDeleted(columnId: string) {
    this.server.emit('column:deleted', { id: columnId });
  }

  /**
   * Evento: Novo Card criado
   * @param data - Dados do card criado
   */
  emitCardCreated(data: any) {
    this.server.emit('card:created', data);
  }

  /**
   * Evento: Card atualizado (pode incluir mudança de posição/coluna)
   * @param data - Dados do card atualizado
   */
  emitCardUpdated(data: any) {
    this.server.emit('card:updated', data);
  }

  /**
   * Evento: Card deletado
   * @param cardId - ID do card deletado
   */
  emitCardDeleted(cardId: string) {
    this.server.emit('card:deleted', { id: cardId });
  }

  /**
   * Evento: Card movido entre colunas
   * Caso especial de update com foco na mudança de posição
   * @param data - Card atualizado com nova posição e coluna
   */
  emitCardMoved(data: any) {
    this.server.emit('card:moved', data);
  }

  /**
   * Listener: Ping do cliente (mantém conexão viva)
   * @param data - Dados enviados pelo cliente
   * @returns Resposta pong
   */
  @SubscribeMessage('ping')
  handlePing(client: Socket, data: any) {
    return { event: 'pong', data };
  }
}
