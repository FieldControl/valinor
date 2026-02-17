import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Interface para configurar o dialog de confirmação
 */
export interface ConfirmDialogConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

/**
 * Serviço para gerenciar o modal de confirmação
 * Centraliza o estado do dialog e permite configuração
 */
@Injectable({
  providedIn: 'root',
})
export class ConfirmDialogService {
  private isOpenSubject = new BehaviorSubject<boolean>(false);
  public isOpen$ = this.isOpenSubject.asObservable();

  private titleSubject = new BehaviorSubject<string>('Confirmar ação');
  public title$ = this.titleSubject.asObservable();

  private messageSubject = new BehaviorSubject<string>('Tem certeza que deseja continuar?');
  public message$ = this.messageSubject.asObservable();

  private confirmTextSubject = new BehaviorSubject<string>('Confirmar');
  public confirmText$ = this.confirmTextSubject.asObservable();

  private cancelTextSubject = new BehaviorSubject<string>('Cancelar');
  public cancelText$ = this.cancelTextSubject.asObservable();

  private confirmAction: (() => void) | null = null;

  /**
   * Abre o dialog de confirmação
   * @param config - Configuração do dialog
   * @param onConfirm - Callback executado ao confirmar
   */
  open(
    config: ConfirmDialogConfig,
    onConfirm: () => void,
  ): void {
    this.titleSubject.next(config.title);
    this.messageSubject.next(config.message);
    this.confirmTextSubject.next(config.confirmText || 'Confirmar');
    this.cancelTextSubject.next(config.cancelText || 'Cancelar');
    this.confirmAction = onConfirm;
    this.isOpenSubject.next(true);
  }

  /**
   * Confirma a ação
   */
  confirm(): void {
    if (this.confirmAction) {
      this.confirmAction();
    }
    this.close();
  }

  /**
   * Cancela a ação
   */
  cancel(): void {
    this.close();
  }

  /**
   * Fecha o dialog
   */
  private close(): void {
    this.isOpenSubject.next(false);
    this.confirmAction = null;
  }
}
