import { NgModule } from "@angular/core";
import { BrowserModule } from "@angular/platform-browser";
import { CommonModule } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { DragDropModule } from "@angular/cdk/drag-drop";

import { AppComponent } from "./app.component";
import { BoardComponent } from "./components/board/board.component";

/**
 * Módulo raiz da aplicação
 * Importa todos os módulos necessários para a aplicação funcionar
 */
@NgModule({
  declarations: [AppComponent, BoardComponent],
  imports: [
    // Módulos do Angular
    BrowserModule,
    CommonModule, // Para diretivas como *ngIf, *ngFor, etc
    HttpClientModule, // Para fazer requisições HTTP
    ReactiveFormsModule, // Para formulários reativos
    FormsModule, // Para formulários template-driven
    DragDropModule, // Para drag-and-drop do CDK
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}
