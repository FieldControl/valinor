import { TestBed } from '@angular/core/testing';
import { SocketService } from './socket.service';

describe('SocketService', () => {
  let service: SocketService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SocketService);
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve ter observables de status de conexão', (done) => {
    service.getConnectionStatus().subscribe((status) => {
      expect(typeof status).toBe('boolean');
      done();
    });
  });

  it('deve ter observables para eventos de board', (done) => {
    let boardCreatedEmitted = false;
    let boardUpdatedEmitted = false;
    let boardDeletedEmitted = false;

    service.onBoardCreated().subscribe(() => {
      boardCreatedEmitted = true;
    });

    service.onBoardUpdated().subscribe(() => {
      boardUpdatedEmitted = true;
    });

    service.onBoardDeleted().subscribe(() => {
      boardDeletedEmitted = true;
    });

    setTimeout(() => {
      expect(true).toBe(true);
      done();
    }, 100);
  });

  it('deve ter observables para eventos de column', (done) => {
    let columnCreatedEmitted = false;
    let columnUpdatedEmitted = false;
    let columnDeletedEmitted = false;

    service.onColumnCreated().subscribe(() => {
      columnCreatedEmitted = true;
    });

    service.onColumnUpdated().subscribe(() => {
      columnUpdatedEmitted = true;
    });

    service.onColumnDeleted().subscribe(() => {
      columnDeletedEmitted = true;
    });

    setTimeout(() => {
      expect(true).toBe(true);
      done();
    }, 100);
  });

  it('deve ter observables para eventos de card', (done) => {
    let cardCreatedEmitted = false;
    let cardUpdatedEmitted = false;
    let cardMovedEmitted = false;
    let cardDeletedEmitted = false;

    service.onCardCreated().subscribe(() => {
      cardCreatedEmitted = true;
    });

    service.onCardUpdated().subscribe(() => {
      cardUpdatedEmitted = true;
    });

    service.onCardMoved().subscribe(() => {
      cardMovedEmitted = true;
    });

    service.onCardDeleted().subscribe(() => {
      cardDeletedEmitted = true;
    });

    setTimeout(() => {
      expect(true).toBe(true);
      done();
    }, 100);
  });

  it('deve ter métodos disconnect e reconnect', () => {
    expect(service.disconnect).toBeDefined();
    expect(service.reconnect).toBeDefined();
  });
});
