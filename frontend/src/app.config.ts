import { ApplicationConfig, importProvidersFrom } from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideHttpClient } from "@angular/common/http";
import { provideAnimations } from "@angular/platform-browser/animations";
import { routes } from "./app/app.routes";

/**
 * Configuração da aplicação Angular
 * Define os provedores globais da aplicação
 * Usa a abordagem standalone (sem NgModule)
 */
export const appConfig: ApplicationConfig = {
  providers: [
    // Provedor de router com as rotas da aplicação
    provideRouter(routes),
    // Provedor de HTTP client para requisições
    provideHttpClient(),
    // Provedor de animações do Angular
    provideAnimations(),
  ],
};
