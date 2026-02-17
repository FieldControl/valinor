import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Componente de diálogo de confirmação
 * Modal reutilizável para confirmação de ações destrutivas
 */
@Component({
  selector: 'app-confirm-dialog',
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class ConfirmDialogComponent {
  @Input() isOpen: boolean | null = false;
  @Input() message: string | null = 'Tem certeza que deseja continuar?';
  @Input() title: string | null = 'Confirmar ação';
  @Input() cancelText: string | null = 'Cancelar';
  @Input() confirmText: string | null = 'Confirmar';
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }
}

