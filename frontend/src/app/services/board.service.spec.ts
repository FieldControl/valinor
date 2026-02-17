import { TestBed } from '@angular/core/testing';
import { BoardService } from './board.service';
import { ApiService } from './api.service';
import { Board, Column, Card } from '../models/kanban.model';
import { of, throwError } from 'rxjs';
import { tap } from 'rxjs/operators';

describe('BoardService', () => {
  let service: BoardService;
  let apiService: jasmine.SpyObj<ApiService>;

  const mockBoard: Board = {
    id: '1',
    title: 'Test Board',
    description: 'Test Description',
    columns: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockColumn: Column = {
    id: 'col-1',
    title: 'Test Column',
    order: 0,
    boardId: '1',
    cards: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockCard: Card = {
    id: 'card-1',
    title: 'Test Card',
    description: 'Test Description',
    order: 0,
    columnId: 'col-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    const apiServiceSpy = jasmine.createSpyObj('ApiService', [
      'getBoards',
      'getBoard',
      'createBoard',
      'updateBoard',
      'deleteBoard',
      'createColumn',
      'updateColumn',
      'deleteColumn',
      'createCard',
      'updateCard',
      'deleteCard',
    ]);

    TestBed.configureTestingModule({
      providers: [BoardService, { provide: ApiService, useValue: apiServiceSpy }],
    });

    service = TestBed.inject(BoardService);
    apiService = TestBed.inject(ApiService) as jasmine.SpyObj<ApiService>;
  });

  describe('Boards', () => {
    it('should load boards successfully', (done) => {
      apiService.getBoards.and.returnValue(of([mockBoard]));

      service.loadBoards();

      service.boards$.subscribe((boards) => {
        expect(boards.length).toBe(1);
        expect(boards[0].title).toBe('Test Board');
        done();
      });
    });

    it('should handle error when loading boards', (done) => {
      apiService.getBoards.and.returnValue(throwError(() => new Error('API Error')));

      service.loadBoards();

      setTimeout(() => {
        service.error$.pipe(
          tap((error) => {
            if (error) {
              expect(error).toBe('Erro ao carregar boards');
              done();
            }
          })
        ).subscribe();
      }, 50);
    });

    it('should select a board', (done) => {
      apiService.getBoard.and.returnValue(of(mockBoard));

      service.selectBoard('1');

      service.selectedBoard$.subscribe((board) => {
        expect(board?.id).toBe('1');
        expect(board?.title).toBe('Test Board');
        done();
      });
    });

    it('should deselect a board', (done) => {
      service.deselectBoard();

      service.selectedBoard$.subscribe((board) => {
        expect(board).toBeNull();
        done();
      });
    });

    it('should create a board', (done) => {
      apiService.createBoard.and.returnValue(of(mockBoard));
      apiService.getBoards.and.returnValue(of([mockBoard]));

      service.createBoard('Test Board', 'Test Description').subscribe((board) => {
        expect(board.title).toBe('Test Board');
        done();
      });
    });

    it('should update a board', (done) => {
      const updatedBoard = { ...mockBoard, title: 'Updated Title' };
      apiService.updateBoard.and.returnValue(of(updatedBoard));

      service.updateBoard('1', 'Updated Title').subscribe((board) => {
        expect(board.title).toBe('Updated Title');
        done();
      });
    });

    it('should delete a board', (done) => {
      apiService.deleteBoard.and.returnValue(of({ message: 'Board deleted' }));

      service.deleteBoard('1').subscribe((response) => {
        expect(response.message).toBe('Board deleted');
        done();
      });
    });

    it('should set loading state during board load', (done) => {
      apiService.getBoards.and.returnValue(of([mockBoard]));

      const loadingStates: boolean[] = [];
      service.loading$.subscribe((state) => {
        loadingStates.push(state);
      });

      service.loadBoards();

      setTimeout(() => {
        expect(loadingStates).toContain(true);
        done();
      }, 100);
    });

    it('should clear error after successful board load', (done) => {
      apiService.getBoards.and.returnValue(of([mockBoard]));

      service.loadBoards();

      service.error$.subscribe((error) => {
        expect(error).toBeNull();
        done();
      });
    });
  });

  describe('Columns', () => {
    it('should create a column', (done) => {
      (service as any).selectedBoardSubject.next(mockBoard);
      apiService.createColumn.and.returnValue(of(mockColumn));
      apiService.getBoard.and.returnValue(of({ ...mockBoard, columns: [mockColumn] }));

      service.createColumn('Test Column').subscribe((column) => {
        expect(column.title).toBe('Test Column');
        done();
      });
    });

    it('should update a column', (done) => {
      (service as any).selectedBoardSubject.next(mockBoard);
      const updatedColumn = { ...mockColumn, title: 'Updated Column' };
      apiService.updateColumn.and.returnValue(of(updatedColumn));
      apiService.getBoard.and.returnValue(of({ ...mockBoard, columns: [updatedColumn] }));

      service.updateColumn('col-1', 'Updated Column').subscribe((column) => {
        expect(column.title).toBe('Updated Column');
        done();
      });
    });

    it('should delete a column', (done) => {
      (service as any).selectedBoardSubject.next(mockBoard);
      apiService.deleteColumn.and.returnValue(of({ message: 'Column deleted' }));
      apiService.getBoard.and.returnValue(of({ ...mockBoard, columns: [] }));

      service.deleteColumn('col-1').subscribe(() => {
        expect(apiService.deleteColumn).toHaveBeenCalledWith('1', 'col-1');
        done();
      });
    });
  });

  describe('Cards', () => {
    it('should create a card', (done) => {
      apiService.createCard.and.returnValue(of(mockCard));
      apiService.getBoard.and.returnValue(
        of({ ...mockBoard, columns: [{ ...mockColumn, cards: [mockCard] }] })
      );

      service.createCard('col-1', 'Test Card', 'Test Description').subscribe((card) => {
        expect(card.title).toBe('Test Card');
        done();
      });
    });

    it('should update a card', (done) => {
      const updatedCard = { ...mockCard, title: 'Updated Card' };
      apiService.updateCard.and.returnValue(of(updatedCard));
      apiService.getBoard.and.returnValue(
        of({ ...mockBoard, columns: [{ ...mockColumn, cards: [updatedCard] }] })
      );

      service.updateCard('col-1', 'card-1', { title: 'Updated Card' }).subscribe((card) => {
        expect(card.title).toBe('Updated Card');
        done();
      });
    });

    it('should delete a card', (done) => {
      apiService.deleteCard.and.returnValue(of({ message: 'Card deleted' }));
      apiService.getBoard.and.returnValue(of({ ...mockBoard, columns: [{ ...mockColumn, cards: [] }] }));

      service.deleteCard('col-1', 'card-1').subscribe((response) => {
        expect(response.message).toBe('Card deleted');
        done();
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle error when creating a board fails', (done) => {
      apiService.createBoard.and.returnValue(throwError(() => new Error('Create failed')));

      service.createBoard('Test Board').subscribe(
        () => {
          fail('should have failed');
        },
        () => {
          service.error$.subscribe((error) => {
            expect(error).toBeDefined();
            done();
          });
        }
      );
    });

    it('should handle error when selecting a board fails', (done) => {
      apiService.getBoard.and.returnValue(throwError(() => new Error('Load failed')));

      service.selectBoard('1');

      setTimeout(() => {
        service.error$.pipe(
          tap((error) => {
            if (error) {
              expect(error).toBe('Erro ao carregar board');
              done();
            }
          })
        ).subscribe();
      }, 50);
    });
  });
});
