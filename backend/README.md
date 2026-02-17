# Kanban Backend API

API robusta para gerenciamento de um Kanban board, desenvolvida com **NestJS** e **TypeORM**.

## Tecnologias Utilizadas

- **NestJS** - Framework Node.js progressivo e escalável
- **TypeORM** - ORM para Node.js com suporte a TypeScript
- **SQLite3** - Banco de dados leve para desenvolvimento
- **Jest** - Framework de testes
- **Class-validator** - Validação de dados
- **TypeScript** - Linguagem tipada

## Arquitetura

A API segue a arquitetura modular do NestJS com a estrutura:

```
src/
├── database/          # Configuração do banco de dados
├── entities/          # Entidades TypeORM (Board, Column, Card)
├── dto/              # Data Transfer Objects para validação
├── boards/           # Módulo de Boards (controller, service, testes)
├── columns/          # Módulo de Columns (controller, service, testes)
├── cards/            # Módulo de Cards (controller, service, testes)
└── app.module.ts     # Módulo principal
```

## Princípios de Design

✅ **SOLID Principles** - Código modular e extensível
✅ **Separation of Concerns** - Cada módulo tem responsabilidade única
✅ **Dependency Injection** - Uso nativo do NestJS
✅ **Clean Code** - Código legível e bem documentado

## Princípios de Design

✅ **SOLID Principles** - Código modular e extensível
✅ **Separation of Concerns** - Cada módulo tem responsabilidade única
✅ **Dependency Injection** - Uso nativo do NestJS
✅ **Clean Code** - Código legível e bem documentado
✅ **Teste-Driven** - Cobertura >= 80% de testes

## 🚀 Instalação e Execução

### Pré-requisitos

- Node.js >= 18
- npm ou yarn

### Instalação das dependências

```bash
npm install
```

### Executar em desenvolvimento (com watch mode)

```bash
npm run start:dev
```

A API estará disponível em `http://localhost:3000`

### Build para produção

```bash
npm run build
```

### Executar em produção

```bash
npm run start:prod
```

## 🧪 Testes

### Executar todos os testes

```bash
npm run test
```

### Executar testes em modo watch

```bash
npm run test:watch
```

### Gerar relatório de cobertura

```bash
npm run test:cov
```

### Testes E2E

```bash
npm run test:e2e
```

## 📚 Endpoints da API

### Boards

- `POST /boards` - Criar um novo board
- `GET /boards` - Listar todos os boards
- `GET /boards/:id` - Obter detalhes de um board completo
- `PATCH /boards/:id` - Atualizar um board
- `DELETE /boards/:id` - Deletar um board e suas dependências

### Columns

- `POST /boards/:boardId/columns` - Criar coluna em um board
- `GET /boards/:boardId/columns` - Listar colunas de um board
- `GET /boards/:boardId/columns/:id` - Obter detalhes de uma coluna
- `PATCH /boards/:boardId/columns/:id` - Atualizar uma coluna
- `DELETE /boards/:boardId/columns/:id` - Deletar uma coluna

### Cards

- `POST /columns/:columnId/cards` - Criar cartão em uma coluna
- `GET /columns/:columnId/cards` - Listar cartões de uma coluna
- `GET /columns/:columnId/cards/:id` - Obter detalhes de um cartão
- `PATCH /columns/:columnId/cards/:id` - Atualizar cartão ou mover para outra coluna
- `DELETE /columns/:columnId/cards/:id` - Deletar um cartão

## 📋 Exemplo de Uso

### 1. Criar um Board

```bash
curl -X POST http://localhost:3000/boards \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Projeto Kanban",
    "description": "Meu primeiro board"
  }'
```

**Resposta:**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Projeto Kanban",
  "description": "Meu primeiro board",
  "columns": [],
  "createdAt": "2026-02-16T14:00:00.000Z",
  "updatedAt": "2026-02-16T14:00:00.000Z"
}
```

### 2. Criar Colunas

```bash
curl -X POST http://localhost:3000/boards/550e8400-e29b-41d4-a716-446655440000/columns \
  -H "Content-Type: application/json" \
  -d '{
    "title": "To Do",
    "order": 0
  }'
```

### 3. Criar Cartões

```bash
curl -X POST http://localhost:3000/columns/{columnId}/cards \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implementar autenticação",
    "description": "Adicionar JWT",
    "order": 0
  }'
```

### 4. Mover Cartão (Drag and Drop)

```bash
curl -X PATCH http://localhost:3000/columns/{columnId}/cards/{cardId} \
  -H "Content-Type: application/json" \
  -d '{
    "columnId": "novo-column-id",
    "order": 0
  }'
```

## 📁 Estrutura de Pastas

```
backend/
├── src/
│   ├── database/
│   │   └── database.module.ts          # Configuração do TypeORM
│   ├── entities/
│   │   ├── board.entity.ts             # Entidade de Board
│   │   ├── column.entity.ts            # Entidade de Column
│   │   └── card.entity.ts              # Entidade de Card
│   ├── dto/
│   │   ├── board.dto.ts                # DTOs de Board
│   │   ├── column.dto.ts               # DTOs de Column
│   │   └── card.dto.ts                 # DTOs de Card
│   ├── boards/
│   │   ├── boards.controller.ts        # Controller de Boards
│   │   ├── boards.service.ts           # Service de Boards
│   │   ├── boards.service.spec.ts      # Testes de Boards
│   │   └── boards.module.ts            # Módulo de Boards
│   ├── columns/
│   │   ├── columns.controller.ts       # Controller de Columns
│   │   ├── columns.service.ts          # Service de Columns
│   │   ├── columns.service.spec.ts     # Testes de Columns
│   │   └── columns.module.ts           # Módulo de Columns
│   ├── cards/
│   │   ├── cards.controller.ts         # Controller de Cards
│   │   ├── cards.service.ts            # Service de Cards
│   │   ├── cards.service.spec.ts       # Testes de Cards
│   │   └── cards.module.ts             # Módulo de Cards
│   ├── app.module.ts                   # Módulo raiz
│   └── main.ts                         # Arquivo de inicialização
├── test/
│   ├── app.e2e-spec.ts                 # Testes E2E
│   └── jest-e2e.json                   # Configuração de testes E2E
├── package.json
├── tsconfig.json
└── README.md
```

## 🔒 Validação e Segurança

- Validação de dados via `class-validator` em todos os DTOs
- Tipos TypeScript com `strict mode` habilitado
- Tratamento centralizado de erros
- Proteção contra dados injetos via `whitelist` do ValidationPipe

## 📖 Documentação do Código

Todos os arquivos incluem comentários em português explicando:

- O propósito de cada classe/função
- Parâmetros e retornos
- Regras de negócio importante
