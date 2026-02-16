# Plano de Implementação - Kanban Full-Stack

## Visão Geral

Implementação de um Kanban completo utilizando **NestJS** para backend e **Angular** para frontend, com foco em código limpo, testes, e boas práticas de engenharia de software.

---

## Fase 1: Backend (NestJS)

### 1.1 Configuração Inicial

- [ ] Instalar dependências: `@nestjs/typeorm`, `typeorm`, `sqlite3`
- [ ] Configurar banco de dados (SQLite em desenvolvimento)
- [ ] Setup de migrations e seeds

### 1.2 Entidades e DTOs

```
entities/
  ├── Board.ts
  ├── Column.ts
  └── Card.ts

dto/
  ├── CreateBoardDto.ts
  ├── CreateColumnDto.ts
  └── CreateCardDto.ts
```

### 1.3 Módulos

```
src/
  ├── boards/
  │   ├── boards.controller.ts
  │   ├── boards.service.ts
  │   ├── boards.module.ts
  │   └── boards.controller.spec.ts
  ├── columns/
  │   ├── columns.controller.ts
  │   ├── columns.service.ts
  │   ├── columns.module.ts
  │   └── columns.controller.spec.ts
  └── cards/
      ├── cards.controller.ts
      ├── cards.service.ts
      ├── cards.module.ts
      └── cards.controller.spec.ts
```

### 1.4 Endpoints da API

**Boards:**

- `POST /boards` - Criar board
- `GET /boards` - Listar boards
- `GET /boards/:id` - Obter board completo (com columns e cards)
- `PATCH /boards/:id` - Atualizar board
- `DELETE /boards/:id` - Deletar board

**Columns:**

- `POST /boards/:boardId/columns` - Criar coluna
- `PATCH /columns/:id` - Atualizar coluna
- `DELETE /columns/:id` - Deletar coluna

**Cards:**

- `POST /columns/:columnId/cards` - Criar card
- `PATCH /cards/:id` - Atualizar card (incluindo mover entre colunas)
- `DELETE /cards/:id` - Deletar card

### 1.5 Testes Backend

- Testes unitários para Services
- Testes integrados para Controllers (e2e)
- Coverage mínimo: 80%

---

## Fase 2: Frontend (Angular)

### 2.1 Estrutura de Componentes

```
src/app/
  ├── components/
  │   ├── dashboard/
  │   ├── board/
  │   ├── column/
  │   ├── card/
  │   └── modals/
  ├── services/
  │   ├── board.service.ts
  │   ├── api.service.ts
  │   └── socket.service.ts
  ├── models/
  │   ├── board.model.ts
  │   ├── column.model.ts
  │   └── card.model.ts
  └── app.component.ts
```

### 2.2 Funcionalidades Principais

- Criar/editar/deletar boards
- Criar/editar/deletar colunas
- Criar/editar/deletar cards
- Drag-and-drop entre colunas (CDK)
- Validação de formulários

### 2.3 Testes Frontend

- Testes unitários de componentes
- Testes de serviços
- Coverage mínimo: 80%

---

## Fase 3: Diferenciais

### 3.1 Socket.io (Realtime)

- Configurar servidor com `@nestjs/websockets`
- Emitir eventos quando boards/columns/cards mudam
- Sincronizar múltiplos clientes em tempo real

### 3.2 Testes E2E

- Cypress ou Protractor
- Fluxos completos de usuário

### 3.3 Deployment

- Docker (opcional)
- Heroku, Netlify ou AWS

---

## Princípios de Engenharia de Software

✅ **SOLID Principles**

- Single Responsibility: Módulos específicos para cada entidade
- Open/Closed: Extensível para novos recursos
- Liskov Substitution: Interfaces bem definidas
- Interface Segregation: DTOs específicos
- Dependency Injection: NestJS + Angular DI

✅ **Clean Code**

- Nomes descritivos
- Funções pequenas e focadas
- Documentação clara
- Sem código duplicado

✅ **Design Patterns**

- Repository Pattern (Services)
- Singleton (Services)
- Factory (Modal/Dialog)
- Observer (RxJS Observables)

✅ **Testes**

- TDD quando possível
- Cobertura >= 80%
- Testes significativos

---

## Status

- [ ] Backend implementado
- [ ] Frontend implementado
- [ ] Testes completos
- [ ] Socket.io integrado
- [ ] E2E tests
- [ ] Documentação final
- [ ] Deploy realizado

---

## Notas

- Usar TypeScript com strict mode
- Prettier + ESLint configurados
- Variáveis de ambiente para configurações sensíveis
- Validação de dados em ambos os lados
- Tratamento de erros apropriado
