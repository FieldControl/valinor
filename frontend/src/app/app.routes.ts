import { Routes } from '@angular/router';
import { AppComponent } from './app.component';
import { NotFoundComponent } from './components/not-found/not-found.component';

/**
 * Rotas da aplicação Kanban
 * Define as rotas disponíveis na aplicação
 */
export const routes: Routes = [
  {
    path: '',
    component: AppComponent,
    data: { title: 'Kanban Board' }
  },
  {
    path: '404',
    component: NotFoundComponent,
    data: { title: 'Página não encontrada' }
  },
  {
    path: '**',
    redirectTo: '/404'
  }
];
