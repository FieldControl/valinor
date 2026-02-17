import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { DashboardComponent } from "./components/dashboard/dashboard.component";
import { ConfirmDialogComponent } from "./components/confirm-dialog/confirm-dialog.component";
import { ConfirmDialogService } from "./services/confirm-dialog.service";

/**
 * Componente raiz da aplicação
 * Renderiza o Dashboard que gerencia toda a aplicação Kanban
 */
@Component({
  selector: "app-root",
  standalone: true,
  imports: [CommonModule, DashboardComponent, ConfirmDialogComponent],
  template: `
    <app-dashboard></app-dashboard>
    <app-confirm-dialog
      [isOpen]="isOpen$ | async"
      [title]="title$ | async"
      [message]="message$ | async"
      [confirmText]="confirmText$ | async"
      [cancelText]="cancelText$ | async"
      (confirm)="confirmDialogService.confirm()"
      (cancel)="confirmDialogService.cancel()"
    ></app-confirm-dialog>
  `,
  styleUrls: ["./app.component.scss"],
  providers: [ConfirmDialogService],
})
export class AppComponent {
  constructor(public confirmDialogService: ConfirmDialogService) {}

  get isOpen$() {
    return this.confirmDialogService.isOpen$;
  }

  get title$() {
    return this.confirmDialogService.title$;
  }

  get message$() {
    return this.confirmDialogService.message$;
  }

  get confirmText$() {
    return this.confirmDialogService.confirmText$;
  }

  get cancelText$() {
    return this.confirmDialogService.cancelText$;
  }
}
