import { TestBed } from '@angular/core/testing';
import { SocketService } from './socket.service';

declare const jasmine: any;

describe('SocketService', () => {
  let service: SocketService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SocketService],
    });
    service = TestBed.inject(SocketService);
  });

  it('deve ser criado', () => {
    (expect as any)(service).toBeTruthy();
  });

  describe('Connection Status', () => {
    it('deve ter método getConnectionStatus', (done) => {
      const status$ = service.getConnectionStatus();
      (expect as any)(status$).toBeDefined();
      
      status$.subscribe((status) => {
        (expect as any)(typeof status).toBe('boolean');
        done();
      });
    });
  });

  describe('Board Events', () => {
    it('deve estar pronto para escutar board:created', (done) => {
      const observable$ = service.onBoardCreated();
      (expect as any)(observable$).toBeDefined();
      done();
    });

    it('deve estar pronto para escutar board:updated', (done) => {
      const observable$ = service.onBoardUpdated();
      (expect as any)(observable$).toBeDefined();
      done();
    });

    it('deve estar pronto para escutar board:deleted', (done) => {
      const observable$ = service.onBoardDeleted();
      (expect as any)(observable$).toBeDefined();
      done();
    });
  });

  describe('Column Events', () => {
    it('deve estar pronto para escutar column:created', (done) => {
      const observable$ = service.onColumnCreated();
      (expect as any)(observable$).toBeDefined();
      done();
    });

    it('deve estar pronto para escutar column:updated', (done) => {
      const observable$ = service.onColumnUpdated();
      (expect as any)(observable$).toBeDefined();
      done();
    });

    it('deve estar pronto para escutar column:deleted', (done) => {
      const observable$ = service.onColumnDeleted();
      (expect as any)(observable$).toBeDefined();
      done();
    });
  });

  describe('Card Events', () => {
    it('deve estar pronto para escutar card:created', (done) => {
      const observable$ = service.onCardCreated();
      (expect as any)(observable$).toBeDefined();
      done();
    });

    it('deve estar pronto para escutar card:updated', (done) => {
      const observable$ = service.onCardUpdated();
      (expect as any)(observable$).toBeDefined();
      done();
    });

    it('deve estar pronto para escutar card:moved', (done) => {
      const observable$ = service.onCardMoved();
      (expect as any)(observable$).toBeDefined();
      done();
    });

    it('deve estar prosto para escutar card:deleted', (done) => {
      const observable$ = service.onCardDeleted();
      (expect as any)(observable$).toBeDefined();
      done();
    });
  });

  describe('Connection Management', () => {
    it('deve ter método disconnect', () => {
      (expect as any)(service.disconnect).toBeDefined();
      (expect as any)(typeof service.disconnect).toBe('function');
    });

    it('deve ter método reconnect', () => {
      (expect as any)(service.reconnect).toBeDefined();
      (expect as any)(typeof service.reconnect).toBe('function');
    });
  });
});


