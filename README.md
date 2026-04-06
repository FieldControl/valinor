Kanban Board

Aplicação fullstack para gerenciamento de tarefas organizada em colunas, com operações completas de criação, edição e exclusão.

Funcionalidades
Criação de colunas
Criação de tarefas
Edição de tarefas em linha
Edição de colunas
Remoção de tarefas
Remoção de colunas
Associação de tarefas a colunas

Tecnologias
Frontend
Angular (Standalone Components)
Angular Forms
Apollo Client (GraphQL)
Backend
NestJS
GraphQL
TypeScript

Execução do projeto
Backend
cd backend
npm install
npm run start:dev

Disponível em:
http://localhost:3000/graphql

Frontend
cd frontend/frontend-app
npm install
npm start

Disponível em:
http://localhost:4200

Estrutura
backend/
  ├── card/
  ├── column/

frontend/
  └── frontend-app/
      └── src/app/
Observações

Os dados são mantidos em memória e são reiniciados ao reiniciar o servidor.

Possíveis melhorias
Persistência com banco de dados
Movimentação de tarefas entre colunas
Melhorias visuais na interface
Autenticação de usuários

Autor
Ghabriel Claro