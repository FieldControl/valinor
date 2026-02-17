import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { ColumnComponent } from './column.component';
import { BoardService } from '../../services/board.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { Column, Card } from '../../models/kanban.model';
import { of } from 'rxjs';

describe('ColumnComponent', () => {
  let component: ColumnComponent;
  let fixture: ComponentFixture<ColumnComponent>;
  let boardService: jasmine.SpyObj<BoardService>;
  let confirmDialogService: jasmine.SpyObj<ConfirmDialogService>;

  const mockCard: Card = {
    id: 'card-1',
    title: 'Test Card',
    description: 'Test Description',
    order: 0,
    columnId: 'col-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockColumn: Column = {
    id: 'col-1',
    title: 'Test Column',
    order: 0,
    boardId: 'board-1',
    cards: [mockCard],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const boardServiceSpy = jasmine.createSpyObj('BoardService', [
      'createCard',
      'updateColumn',
      'deleteColumn',
    ]);
    const confirmDialogServiceSpy = jasmine.createSpyObj('ConfirmDialogService', ['open']);

    await TestBed.configureTestingModule({
      imports: [ColumnComponent, ReactiveFormsModule, DragDropModule],
      providers: [
        { provide: BoardService, useValue: boardServiceSpy },
        { provide: ConfirmDialogService, useValue: confirmDialogServiceSpy },
      ],
    }).compileComponents();

    boardService = TestBed.inject(BoardService) as jasmine.SpyObj<BoardService>;
    confirmDialogService = TestBed.inject(ConfirmDialogService) as jasmine.SpyObj<ConfirmDialogService>;

    fixture = TestBed.createComponent(ColumnComponent);
    component = fixture.componentInstance;
    component.column = mockColumn;
    component.columnIds = ['col-1', 'col-2'];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize forms', () => {
    expect(component.cardForm).toBeDefined();
    expect(component.editForm).toBeDefined();
  });

  it('should have column input', () => {
    expect(component.column).toBe(mockColumn);
  });

  it('should have columnIds input', () => {
    expect(component.columnIds).toEqual(['col-1', 'col-2']);
  });

  it('should require title for card form', () => {
    const titleControl = component.cardForm.get('title');
    titleControl?.setValue('');
    expect(titleControl?.hasError('required')).toBeTruthy();
  });

  it('should require minimum 3 characters for card title', () => {
    const titleControl = component.cardForm.get('title');
    titleControl?.setValue('ab');
    expect(titleControl?.hasError('minlength')).toBeTruthy();
  });

  it('should toggle create card form visibility', () => {
    expect(component.showCreateCard).toBeFalsy();
    component.toggleCreateCard();
    expect(component.showCreateCard).toBeTruthy();
    component.toggleCreateCard();
    expect(component.showCreateCard).toBeFalsy();
  });

  it('should reset form when hiding create card form', () => {
    component.cardForm.patchValue({
      title: 'Test Card',
      description: 'Test Description',
    });
    component.toggleCreateCard();
    component.toggleCreateCard();
    expect(component.cardForm.get('title')?.value).toBeNull();
    expect(component.cardForm.get('description')?.value).toBeNull();
  });

  it('should create card with valid form', () => {
    boardService.createCard.and.returnValue(of(mockCard));

    component.cardForm.patchValue({
      title: 'New Card',
      description: 'New Description',
    });

    component.createCard();

    expect(boardService.createCard).toHaveBeenCalledWith('col-1', 'New Card', 'New Description');
  });

  it('should not create card with invalid form', () => {
    component.cardForm.patchValue({
      title: '',
    });

    component.createCard();

    expect(boardService.createCard).not.toHaveBeenCalled();
  });

  it('should reset form after successful card creation', () => {
    boardService.createCard.and.returnValue(of(mockCard));

    component.cardForm.patchValue({
      title: 'New Card',
    });

    component.createCard();

    expect(component.cardForm.get('title')?.value).toBeNull();
  });

  it('should hide create card form after successful card creation', () => {
    boardService.createCard.and.returnValue(of(mockCard));
    component.showCreateCard = true;

    component.cardForm.patchValue({
      title: 'New Card',
    });

    component.createCard();

    expect(component.showCreateCard).toBeFalsy();
  });

  it('should toggle column edit', () => {
    expect(component.editingColumn).toBeFalsy();
    component.toggleEditColumn();
    expect(component.editingColumn).toBeTruthy();
    expect(component.editForm.get('title')?.value).toBe('Test Column');
  });

  it('should require title for edit form', () => {
    component.toggleEditColumn();
    const titleControl = component.editForm.get('title');
    titleControl?.setValue('');
    expect(titleControl?.hasError('required')).toBeTruthy();
  });

  it('should update column with valid form', () => {
    boardService.updateColumn.and.returnValue(of(mockColumn));

    component.toggleEditColumn();
    component.editForm.patchValue({
      title: 'Updated Column',
    });

    component.updateColumn();

    expect(boardService.updateColumn).toHaveBeenCalledWith('col-1', 'Updated Column');
  });

  it('should not update column with invalid form', () => {
    component.toggleEditColumn();
    component.editForm.patchValue({
      title: '',
    });

    component.updateColumn();

    expect(boardService.updateColumn).not.toHaveBeenCalled();
  });

  it('should close edit mode after successful column update', () => {
    boardService.updateColumn.and.returnValue(of(mockColumn));
    component.editingColumn = true;

    component.editForm.patchValue({
      title: 'Updated Column',
    });

    component.updateColumn();

    expect(component.editingColumn).toBeFalsy();
  });

  it('should open confirm dialog when deleting column', () => {
    component.deleteColumn();

    expect(confirmDialogService.open).toHaveBeenCalled();
  });

  it('should delete column after confirmation', () => {
    boardService.deleteColumn.and.returnValue(of({ message: 'Column deleted' }));

    let confirmCallback: (() => void) | undefined;
    confirmDialogService.open.and.callFake((config: any, callback: () => void) => {
      confirmCallback = callback;
    });

    component.deleteColumn();
    confirmCallback?.();

    expect(boardService.deleteColumn).toHaveBeenCalledWith('col-1');
  });

  it('should cleanup subscriptions on destroy', () => {
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });

  it('should show column cards', () => {
    expect(component.column.cards).toEqual([mockCard]);
    expect(component.column.cards.length).toBe(1);
  });
});
