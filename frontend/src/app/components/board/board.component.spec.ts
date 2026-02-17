import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { BoardComponent } from './board.component';
import { BoardService } from '../../services/board.service';
import { Board, Column, Card } from '../../models/kanban.model';
import { of } from 'rxjs';

describe('BoardComponent', () => {
  let component: BoardComponent;
  let fixture: ComponentFixture<BoardComponent>;
  let boardService: jasmine.SpyObj<BoardService>;

  const mockColumn: Column = {
    id: 'col-1',
    title: 'Test Column',
    order: 0,
    boardId: 'board-1',
    cards: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockBoard: Board = {
    id: 'board-1',
    title: 'Test Board',
    description: 'Test Description',
    columns: [mockColumn],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const boardServiceSpy = jasmine.createSpyObj('BoardService', ['createColumn']);
    const selectedBoardSubject = new BehaviorSubject<Board>(mockBoard);
    boardServiceSpy.selectedBoard$ = selectedBoardSubject.asObservable();
    (boardServiceSpy as any).selectedBoardSubject = selectedBoardSubject;

    await TestBed.configureTestingModule({
      imports: [BoardComponent, ReactiveFormsModule],
      providers: [{ provide: BoardService, useValue: boardServiceSpy }],
    }).compileComponents();

    boardService = TestBed.inject(BoardService) as jasmine.SpyObj<BoardService>;
    fixture = TestBed.createComponent(BoardComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form on init', () => {
    fixture.detectChanges();
    expect(component.columnForm).toBeDefined();
    expect(component.columnForm.get('title')).toBeDefined();
  });

  it('should set current board from Input', () => {
    component.board = mockBoard;
    expect(component.currentBoard).toBe(mockBoard);
  });

  it('should require title for column form', () => {
    fixture.detectChanges();
    const titleControl = component.columnForm.get('title');
    titleControl?.setValue('');
    expect(titleControl?.hasError('required')).toBeTruthy();
  });

  it('should require minimum 3 characters for column title', () => {
    fixture.detectChanges();
    const titleControl = component.columnForm.get('title');
    titleControl?.setValue('ab');
    expect(titleControl?.hasError('minlength')).toBeTruthy();
  });

  it('should toggle create column form visibility', () => {
    fixture.detectChanges();
    expect(component.showCreateColumn).toBeFalsy();
    component.toggleCreateColumn();
    expect(component.showCreateColumn).toBeTruthy();
    component.toggleCreateColumn();
    expect(component.showCreateColumn).toBeFalsy();
  });

  it('should reset form when hiding create column form', () => {
    fixture.detectChanges();
    component.columnForm.patchValue({ title: 'Test Column' });
    component.toggleCreateColumn();
    component.toggleCreateColumn();
    expect(component.columnForm.get('title')?.value).toBeNull();
  });

  it('should create column with valid form', () => {
    boardService.createColumn.and.returnValue(of(mockColumn));
    fixture.detectChanges();

    component.columnForm.patchValue({
      title: 'New Column',
    });

    component.createColumn();

    expect(boardService.createColumn).toHaveBeenCalledWith('New Column');
  });

  it('should not create column with invalid form', () => {
    fixture.detectChanges();
    component.columnForm.patchValue({
      title: '',
    });

    component.createColumn();

    expect(boardService.createColumn).not.toHaveBeenCalled();
  });

  it('should reset form after successful column creation', () => {
    boardService.createColumn.and.returnValue(of(mockColumn));
    fixture.detectChanges();

    component.columnForm.patchValue({
      title: 'New Column',
    });

    component.createColumn();

    expect(component.columnForm.get('title')?.value).toBeNull();
  });

  it('should hide create column form after successful column creation', () => {
    boardService.createColumn.and.returnValue(of(mockColumn));
    component.showCreateColumn = true;
    fixture.detectChanges();

    component.columnForm.patchValue({
      title: 'New Column',
    });

    component.createColumn();

    expect(component.showCreateColumn).toBeFalsy();
  });

  it('should emit back event', () => {
    spyOn(component.back, 'emit');
    fixture.detectChanges();

    component.back.emit();

    expect(component.back.emit).toHaveBeenCalled();
  });

  it('should expose board$ observable', (done) => {
    fixture.detectChanges();
    component.board$.subscribe((board) => {
      expect(board?.id).toBe('board-1');
      done();
    });
  });

  it('should derive columnIds$ observable from board$', (done) => {
    fixture.detectChanges();
    component.columnIds$.subscribe((ids) => {
      expect(ids.length).toBe(1);
      expect(ids[0]).toBe('col-1');
      done();
    });
  });

  it('should return empty column IDs when board is null', (done) => {
    (boardService as any).selectedBoardSubject.next(null);
    fixture.detectChanges();

    setTimeout(() => {
      component.columnIds$.subscribe((ids) => {
        expect(ids.length).toBe(0);
        done();
      });
    }, 100);
  });

  it('should cleanup subscriptions on destroy', () => {
    fixture.detectChanges();
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });

  it('should apply Input setter for board', () => {
    const newBoard: Board = { ...mockBoard, id: 'board-2', title: 'Another Board' };
    component.board = newBoard;
    expect(component.currentBoard?.id).toBe('board-2');
  });
});
