/**
 * Ponto de entrada da aplicação Angular
 * Bootstrap da aplicação
 */
import { bootstrapApplication } from "@angular/platform-browser";
import { AppComponent } from "./app/app.component";
import { appConfig } from "./app.config";

// Bootstrap da aplicação Angular
bootstrapApplication(AppComponent, appConfig).catch((err) =>
  console.error(err),
);
