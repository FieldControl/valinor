import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ApiService } from './api.service';
import { Board, Column, Card } from '../models/kanban.model';
import { environment } from '../../environments/environment';

describe('ApiService', () => {
  let service: ApiService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ApiService],
    });
    service = TestBed.inject(ApiService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Boards', () => {
    it('should create a board', () => {
      const mockBoard: Board = {
        id: '1',
        title: 'Test Board',
        description: 'Test Description',
        columns: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.createBoard('Test Board', 'Test Description').subscribe((board) => {
        expect(board.title).toBe('Test Board');
        expect(board.description).toBe('Test Description');
      });

      const req = httpMock.expectOne(`${apiUrl}/boards`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({
        title: 'Test Board',
        description: 'Test Description',
      });
      req.flush(mockBoard);
    });

    it('should create a board without description', () => {
      const mockBoard: Board = {
        id: '1',
        title: 'Test Board',
        columns: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.createBoard('Test Board').subscribe((board) => {
        expect(board.title).toBe('Test Board');
      });

      const req = httpMock.expectOne(`${apiUrl}/boards`);
      expect(req.request.body).toEqual({
        title: 'Test Board',
        description: undefined,
      });
      req.flush(mockBoard);
    });

    it('should get all boards', () => {
      const mockBoards: Board[] = [
        {
          id: '1',
          title: 'Board 1',
          columns: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          title: 'Board 2',
          columns: [],
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      service.getBoards().subscribe((boards) => {
        expect(boards.length).toBe(2);
        expect(boards[0].title).toBe('Board 1');
      });

      const req = httpMock.expectOne(`${apiUrl}/boards`);
      expect(req.request.method).toBe('GET');
      req.flush(mockBoards);
    });

    it('should get a single board', () => {
      const mockBoard: Board = {
        id: '1',
        title: 'Test Board',
        columns: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.getBoard('1').subscribe((board) => {
        expect(board.id).toBe('1');
        expect(board.title).toBe('Test Board');
      });

      const req = httpMock.expectOne(`${apiUrl}/boards/1`);
      expect(req.request.method).toBe('GET');
      req.flush(mockBoard);
    });

    it('should update a board', () => {
      const mockBoard: Board = {
        id: '1',
        title: 'Updated Board',
        description: 'Updated Description',
        columns: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.updateBoard('1', 'Updated Board', 'Updated Description').subscribe((board) => {
        expect(board.title).toBe('Updated Board');
      });

      const req = httpMock.expectOne(`${apiUrl}/boards/1`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual({
        title: 'Updated Board',
        description: 'Updated Description',
      });
      req.flush(mockBoard);
    });

    it('should delete a board', () => {
      service.deleteBoard('1').subscribe((response) => {
        expect(response.message).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/boards/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ message: 'Board deleted' });
    });
  });

  describe('Columns', () => {
    it('should create a column', () => {
      const mockColumn: Column = {
        id: '1',
        title: 'Test Column',
        order: 0,
        boardId: 'board-1',
        cards: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.createColumn('board-1', 'Test Column').subscribe((column) => {
        expect(column.title).toBe('Test Column');
      });

      const req = httpMock.expectOne(`${apiUrl}/boards/board-1/columns`);
      expect(req.request.method).toBe('POST');
      req.flush(mockColumn);
    });

    it('should update a column', () => {
      const mockColumn: Column = {
        id: '1',
        title: 'Updated Column',
        order: 0,
        boardId: 'board-1',
        cards: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.updateColumn('board-1', '1', 'Updated Column').subscribe((column) => {
        expect(column.title).toBe('Updated Column');
      });

      const req = httpMock.expectOne(`${apiUrl}/boards/board-1/columns/1`);
      expect(req.request.method).toBe('PATCH');
      req.flush(mockColumn);
    });

    it('should delete a column', () => {
      service.deleteColumn('board-1', '1').subscribe((response) => {
        expect(response.message).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/boards/board-1/columns/1`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ message: 'Column deleted' });
    });
  });

  describe('Cards', () => {
    it('should create a card', () => {
      const mockCard: Card = {
        id: '1',
        title: 'Test Card',
        description: 'Test Description',
        order: 0,
        columnId: 'col-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.createCard('col-1', 'Test Card', 'Test Description').subscribe((card) => {
        expect(card.title).toBe('Test Card');
      });

      const req = httpMock.expectOne(`${apiUrl}/columns/col-1/cards`);
      expect(req.request.method).toBe('POST');
      req.flush(mockCard);
    });

    it('should update a card', () => {
      const mockCard: Card = {
        id: '1',
        title: 'Updated Card',
        description: 'Updated Description',
        order: 0,
        columnId: 'col-1',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      service.updateCard('col-1', 'card-1', { title: 'Updated Card', description: 'Updated Description' }).subscribe((card) => {
        expect(card.title).toBe('Updated Card');
      });

      const req = httpMock.expectOne(`${apiUrl}/columns/col-1/cards/card-1`);
      expect(req.request.method).toBe('PATCH');
      req.flush(mockCard);
    });

    it('should delete a card', () => {
      service.deleteCard('col-1', 'card-1').subscribe((response) => {
        expect(response.message).toBeDefined();
      });

      const req = httpMock.expectOne(`${apiUrl}/columns/col-1/cards/card-1`);
      expect(req.request.method).toBe('DELETE');
      req.flush({ message: 'Card deleted' });
    });
  });
});
