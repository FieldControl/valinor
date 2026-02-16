import { ApplicationConfig, importProvidersFrom } from "@angular/core";
import { provideHttpClient } from "@angular/common/http";
import { AppModule } from "./app/app.module";

/**
 * Configuração da aplicação Angular
 * Define os provedores globais da aplicação
 */
export const appConfig: ApplicationConfig = {
  providers: [
    // Provedor de HTTP client para requisições
    provideHttpClient(),
    // Importa o módulo raiz
    importProvidersFrom(AppModule),
  ],
};
