import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CardComponent } from './card.component';
import { BoardService } from '../../services/board.service';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { Card } from '../../models/kanban.model';
import { of } from 'rxjs';

describe('CardComponent', () => {
  let component: CardComponent;
  let fixture: ComponentFixture<CardComponent>;
  let boardService: jasmine.SpyObj<BoardService>;
  let confirmDialogService: jasmine.SpyObj<ConfirmDialogService>;

  const mockCard: Card = {
    id: 'card-1',
    title: 'Test Card',
    description: 'Test Description',
    order: 0,
    columnId: 'col-1',
    createdAt: new Date(2026, 1, 17),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const boardServiceSpy = jasmine.createSpyObj('BoardService', ['updateCard', 'deleteCard']);
    const confirmDialogServiceSpy = jasmine.createSpyObj('ConfirmDialogService', ['open']);

    await TestBed.configureTestingModule({
      imports: [CardComponent, ReactiveFormsModule, DragDropModule],
      providers: [
        { provide: BoardService, useValue: boardServiceSpy },
        { provide: ConfirmDialogService, useValue: confirmDialogServiceSpy },
      ],
    }).compileComponents();

    boardService = TestBed.inject(BoardService) as jasmine.SpyObj<BoardService>;
    confirmDialogService = TestBed.inject(ConfirmDialogService) as jasmine.SpyObj<ConfirmDialogService>;

    fixture = TestBed.createComponent(CardComponent);
    component = fixture.componentInstance;
    component.card = mockCard;
    component.columnId = 'col-1';
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize edit form', () => {
    expect(component.editForm).toBeDefined();
    expect(component.editForm.get('title')).toBeDefined();
    expect(component.editForm.get('description')).toBeDefined();
  });

  it('should have card input', () => {
    expect(component.card).toBe(mockCard);
  });

  it('should have columnId input', () => {
    expect(component.columnId).toBe('col-1');
  });

  it('should not be editing initially', () => {
    expect(component.isEditing).toBeFalsy();
  });

  it('should toggle edit mode', () => {
    expect(component.isEditing).toBeFalsy();
    component.toggleEdit();
    expect(component.isEditing).toBeTruthy();
  });

  it('should populate edit form with card data when enabling edit mode', () => {
    component.toggleEdit();

    expect(component.editForm.get('title')?.value).toBe('Test Card');
    expect(component.editForm.get('description')?.value).toBe('Test Description');
  });

  it('should disable edit mode when toggling again', () => {
    component.toggleEdit();
    expect(component.isEditing).toBeTruthy();
    component.toggleEdit();
    expect(component.isEditing).toBeFalsy();
  });

  it('should require title in edit form', () => {
    const titleControl = component.editForm.get('title');
    titleControl?.setValue('');
    expect(titleControl?.hasError('required')).toBeTruthy();
  });

  it('should require minimum 3 characters for card title', () => {
    const titleControl = component.editForm.get('title');
    titleControl?.setValue('ab');
    expect(titleControl?.hasError('minlength')).toBeTruthy();
  });

  it('should update card with valid form', () => {
    boardService.updateCard.and.returnValue(of(mockCard));

    component.toggleEdit();
    component.editForm.patchValue({
      title: 'Updated Card',
      description: 'Updated Description',
    });

    component.updateCard();

    expect(boardService.updateCard).toHaveBeenCalledWith('col-1', 'card-1', {
      title: 'Updated Card',
      description: 'Updated Description',
    });
  });

  it('should not update card with invalid form', () => {
    component.toggleEdit();
    component.editForm.patchValue({
      title: '',
    });

    component.updateCard();

    expect(boardService.updateCard).not.toHaveBeenCalled();
  });

  it('should close edit mode after successful card update', () => {
    boardService.updateCard.and.returnValue(of(mockCard));
    component.isEditing = true;

    component.editForm.patchValue({
      title: 'Updated Card',
    });

    component.updateCard();

    expect(component.isEditing).toBeFalsy();
  });

  it('should allow updating only title', () => {
    boardService.updateCard.and.returnValue(of(mockCard));

    component.toggleEdit();
    component.editForm.patchValue({
      title: 'New Title',
      description: 'Test Description',
    });

    component.updateCard();

    expect(boardService.updateCard).toHaveBeenCalledWith('col-1', 'card-1', {
      title: 'New Title',
      description: 'Test Description',
    });
  });

  it('should open confirm dialog when deleting card', () => {
    component.deleteCard();

    expect(confirmDialogService.open).toHaveBeenCalled();
    const dialogConfig = confirmDialogService.open.calls.mostRecent().args[0];
    expect(dialogConfig.title).toBe('Deletar Cartão');
    expect(dialogConfig.message).toContain('Test Card');
  });

  it('should delete card after confirmation', () => {
    boardService.deleteCard.and.returnValue(of({ message: 'Card deleted' }));

    let confirmCallback: (() => void) | undefined;
    confirmDialogService.open.and.callFake((config: any, callback: () => void) => {
      confirmCallback = callback;
    });

    component.deleteCard();
    confirmCallback?.();

    expect(boardService.deleteCard).toHaveBeenCalledWith('col-1', 'card-1');
  });

  it('should format date correctly', () => {
    const formatted = component.formattedDate;
    expect(formatted).toBe('17/02/2026');
  });

  it('should cleanup subscriptions on destroy', () => {
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });

  it('should handle card without description', () => {
    const cardWithoutDescription: Card = {
      ...mockCard,
      description: undefined,
    };
    component.card = cardWithoutDescription;

    component.toggleEdit();

    expect(component.editForm.get('description')?.value).toBeUndefined();
  });

  it('should display card title', () => {
    expect(component.card.title).toBe('Test Card');
  });

  it('should display card order', () => {
    expect(component.card.order).toBe(0);
  });
});
