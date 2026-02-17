import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { DashboardComponent } from './dashboard.component';
import { BoardService } from '../../services/board.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { Board } from '../../models/kanban.model';
import { of, throwError } from 'rxjs';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let boardService: jasmine.SpyObj<BoardService>;
  let confirmDialogService: jasmine.SpyObj<ConfirmDialogService>;

  const mockBoard: Board = {
    id: '1',
    title: 'Test Board',
    description: 'Test Description',
    columns: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const boardServiceSpy = jasmine.createSpyObj('BoardService', [
      'loadBoards',
      'selectBoard',
      'createBoard',
      'deleteBoard',
    ]);
    const confirmDialogServiceSpy = jasmine.createSpyObj('ConfirmDialogService', ['open']);

    boardServiceSpy.boards$ = of([mockBoard]);
    boardServiceSpy.selectedBoard$ = of(null);
    boardServiceSpy.loading$ = of(false);
    boardServiceSpy.error$ = of(null);

    await TestBed.configureTestingModule({
      imports: [DashboardComponent, ReactiveFormsModule],
      providers: [
        { provide: BoardService, useValue: boardServiceSpy },
        { provide: ConfirmDialogService, useValue: confirmDialogServiceSpy },
      ],
    }).compileComponents();

    boardService = TestBed.inject(BoardService) as jasmine.SpyObj<BoardService>;
    confirmDialogService = TestBed.inject(ConfirmDialogService) as jasmine.SpyObj<ConfirmDialogService>;

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load boards on init', () => {
    expect(boardService.loadBoards).toHaveBeenCalled();
  });

  it('should initialize form on init', () => {
    expect(component.boardForm).toBeDefined();
    expect(component.boardForm.get('title')).toBeDefined();
    expect(component.boardForm.get('description')).toBeDefined();
  });

  it('should require title in form', () => {
    const titleControl = component.boardForm.get('title');
    titleControl?.setValue('');
    expect(titleControl?.hasError('required')).toBeTruthy();
  });

  it('should require minimum 3 characters for title', () => {
    const titleControl = component.boardForm.get('title');
    titleControl?.setValue('ab');
    expect(titleControl?.hasError('minlength')).toBeTruthy();
  });

  it('should toggle create form visibility', () => {
    expect(component.showCreateForm).toBeFalsy();
    component.toggleCreateForm();
    expect(component.showCreateForm).toBeTruthy();
    component.toggleCreateForm();
    expect(component.showCreateForm).toBeFalsy();
  });

  it('should reset form when hiding create form', () => {
    component.boardForm.patchValue({
      title: 'Test Board',
      description: 'Test Description',
    });
    component.toggleCreateForm();
    component.toggleCreateForm();
    expect(component.boardForm.get('title')?.value).toBeNull();
    expect(component.boardForm.get('description')?.value).toBeNull();
  });

  it('should create board with valid form', () => {
    boardService.createBoard.and.returnValue(of(mockBoard));

    component.boardForm.patchValue({
      title: 'New Board',
      description: 'New Description',
    });

    component.createBoard();

    expect(boardService.createBoard).toHaveBeenCalledWith('New Board', 'New Description');
  });

  it('should not create board with invalid form', () => {
    component.boardForm.patchValue({
      title: '',
    });

    component.createBoard();

    expect(boardService.createBoard).not.toHaveBeenCalled();
  });

  it('should reset form after successful board creation', () => {
    boardService.createBoard.and.returnValue(of(mockBoard));

    component.boardForm.patchValue({
      title: 'New Board',
      description: 'New Description',
    });

    component.createBoard();

    expect(component.boardForm.get('title')?.value).toBeNull();
  });

  it('should hide create form after successful board creation', () => {
    boardService.createBoard.and.returnValue(of(mockBoard));
    component.showCreateForm = true;

    component.boardForm.patchValue({
      title: 'New Board',
    });

    component.createBoard();

    expect(component.showCreateForm).toBeFalsy();
  });

  it('should select board', () => {
    component.selectBoard(mockBoard);
    expect(boardService.selectBoard).toHaveBeenCalledWith('1');
  });

  it('should open confirm dialog when deleting board', () => {
    const event = new Event('click');
    spyOn(event, 'stopPropagation');

    component.deleteBoard('1', event);

    expect(event.stopPropagation).toHaveBeenCalled();
    expect(confirmDialogService.open).toHaveBeenCalled();
  });

  it('should delete board after confirmation', () => {
    boardService.deleteBoard.and.returnValue(of({ message: 'Board deleted' }));
    const event = new Event('click');

    let confirmCallback: (() => void) | undefined;
    confirmDialogService.open.and.callFake((config, callback) => {
      confirmCallback = callback;
    });

    component.deleteBoard('1', event);
    confirmCallback?.();

    expect(boardService.deleteBoard).toHaveBeenCalledWith('1');
  });

  it('should expose boards$ observable', (done) => {
    component.boards$.subscribe((boards) => {
      expect(boards.length).toBe(1);
      expect(boards[0].title).toBe('Test Board');
      done();
    });
  });

  it('should expose loading$ observable', (done) => {
    component.loading$.subscribe((loading) => {
      expect(loading).toBeFalsy();
      done();
    });
  });

  it('should cleanup subscriptions on destroy', () => {
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });
});
