# 🏗️ Arquitetura do Projeto Kanban

## Visão Geral

O projeto Kanban é uma aplicação full-stack construída com **NestJS** (backend) e **Angular** (frontend), com suporte a **sincronização em tempo real** via Socket.io.

## Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENTE (Navegador)                      │
├─────────────────────────────────────────────────────────────┤
│                  Angular 18 Application                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │           Componentes (Smart & Presentational)      │   │
│  │  - Dashboard  - Board  - Column  - Card             │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Serviços (Data Layer)                               │   │
│  │  - ApiService (HTTP)   - BoardService               │   │
│  │  - SocketService       - ConfirmDialogService       │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↕ HTTP + WebSocket
┌─────────────────────────────────────────────────────────────┐
│                 NestJS API Server (porta 3000)              │
├─────────────────────────────────────────────────────────────┤
│               Controllers (HTTP Routes)                      │
│  - BoardsController    - ColumnsController                  │
│  - CardsController                                           │
├─────────────────────────────────────────────────────────────┤
│            Services (Business Logic)                         │
│  - BoardsService       - ColumnsService                      │
│  - CardsService        - KanbanGateway (WebSocket)           │
├─────────────────────────────────────────────────────────────┤
│             Database Layer (TypeORM)                         │
│  - Repositories        - Entities                            │
│  - Relations           - Migrations                          │
├─────────────────────────────────────────────────────────────┤
│                   SQLite Database                            │
│  - boards table        - columns table                       │
│  - cards table                                               │
└─────────────────────────────────────────────────────────────┘
```

## Estrutura de Pastas

### Backend (`backend/src/`)
```
backend/src/
├── app.module.ts              # Módulo raiz
├── app.controller.ts          # Controller raiz
├── app.service.ts             # Service raiz
├── main.ts                    # Entry point
├── kanban.gateway.ts          # WebSocket Gateway
├── kanban-gateway.module.ts   # Gateway Module
├── database/                  # Database configuration
│   └── database.module.ts
├── boards/                    # Boards module
│   ├── boards.module.ts
│   ├── boards.controller.ts
│   ├── boards.service.ts
│   └── boards.controller.spec.ts
├── columns/                   # Columns module
│   ├── columns.module.ts
│   ├── columns.controller.ts
│   ├── columns.service.ts
│   └── columns.controller.spec.ts
├── cards/                     # Cards module
│   ├── cards.module.ts
│   ├── cards.controller.ts
│   ├── cards.service.ts
│   └── cards.controller.spec.ts
├── entities/                  # TypeORM entities
│   ├── board.entity.ts
│   ├── column.entity.ts
│   └── card.entity.ts
└── dto/                       # Data Transfer Objects
    ├── board.dto.ts
    ├── column.dto.ts
    └── card.dto.ts
```

### Frontend (`frontend/src/app/`)
```
frontend/src/app/
├── app.component.ts           # Root component
├── app.module.ts              # Root module
├── app.routes.ts              # Routing config
├── app.config.ts              # App configuration
├── components/
│   ├── dashboard/             # Dashboard (lista de boards)
│   │   ├── dashboard.component.ts
│   │   ├── dashboard.component.html
│   │   └── dashboard.component.spec.ts
│   ├── board/                 # Board (contém colunas)
│   │   ├── board.component.ts
│   │   ├── board.component.html
│   │   └── board.component.spec.ts
│   ├── column/                # Column (contém cards)
│   │   ├── column.component.ts
│   │   ├── column.component.html
│   │   └── column.component.spec.ts
│   ├── card/                  # Card (individual)
│   │   ├── card.component.ts
│   │   ├── card.component.html
│   │   └── card.component.spec.ts
│   ├── confirm-dialog/        # Dialog para confirmação
│   │   └── confirm-dialog.component.ts
│   └── not-found/             # 404 page
│       └── not-found.component.ts
├── services/
│   ├── api.service.ts         # HTTP calls to backend
│   ├── api.service.spec.ts
│   ├── board.service.ts       # State management & sync
│   ├── board.service.spec.ts
│   ├── socket.service.ts      # WebSocket management
│   ├── socket.service.spec.ts
│   └── confirm-dialog.service.ts
├── models/
│   └── kanban.model.ts        # TypeScript interfaces
└── environments/
    ├── environment.ts         # Dev config
    └── environment.prod.ts    # Prod config
```

## Fluxo de Dados

### 1. **Criar um Board**

```
User Input → Dashboard Component
    ↓
BoardService.createBoard()
    ↓
ApiService.createBoard() [POST /boards]
    ↓
NestJS Backend
    ├── BoardsController.create()
    ├── BoardsService.create()
    ├── Save to Database
    ├── KanbanGateway.emitBoardCreated()
    └── Broadcast via WebSocket

SocketService listener
    ↓
BoardService detects event
    ↓
Update local state (BehaviorSubject)
    ↓
Dashboard Component detects update
    ↓
UI Re-renders
```

### 2. **Sincronização em Tempo Real (WebSocket)**

```
Usuário A faz uma ação
    ↓
Backend emite evento via Gateway
    ↓
WebSocket broadcast para todos os clientes
    ↓
Usuário B recebe evento no Socket.service
    ↓
Socket.service emite através de observables
    ↓
BoardService escuta e atualiza estado
    ↓
UI do Usuário B atualiza automaticamente
```

## Padrões de Design Utilizados

### 1. **MVC (Model-View-Controller)**
- **Model**: Entidades e DTOs
- **View**: Componentes Angular
- **Controller**: Controllers NestJS

### 2. **Repository Pattern**
- TypeORM repositories para acesso a dados
- Interface de abstração entre business logic e database

### 3. **Service Layer Pattern**
- Services encapsulam lógica de negócio
- Reutilizável em múltiplos controllers

### 4. **Observer Pattern**
- RxJS BehaviorSubjects para reatividade
- Componentes observam mudanças no estado

### 5. **Dependency Injection**
- NestJS DI container para backend
- Angular DI para frontend
- Facilita testes e desacoplamento

### 6. **Module Pattern**
- NestJS modules agrupam features relacionadas
- Encapsulamento de domínios

## Relacionamentos de Dados

```
┌────────────┐         ┌─────────────┐         ┌────────┐
│   Board    │         │    Column   │         │  Card  │
├────────────┤         ├─────────────┤         ├────────┤
│ id         │────1:N──│ id          │────1:N──│ id     │
│ title      │         │ title       │         │ title  │
│ description│         │ order       │         │ order  │
│ createdAt  │         │ boardId(FK) │         │ desc.  │
│ updatedAt  │         │ createdAt   │         │columnId│
└────────────┘         │ updatedAt   │         │(FK)    │
                       └─────────────┘         └────────┘
```

## Stack Tecnológico

### Backend
- **Framework**: NestJS 11
- **Linguagem**: TypeScript 5.4
- **Banco de Dados**: SQLite (desenvolvimento) 
- **ORM**: TypeORM
- **WebSocket**: Socket.io
- **Validação**: Class Validator
- **Testing**: Jest, Supertest

### Frontend
- **Framework**: Angular 18
- **Linguagem**: TypeScript 5.4
- **Estilo**: SCSS
- **UI Components**: Angular Material CDK
- **HTTP Client**: HttpClient (built-in)
- **WebSocket Client**: Socket.io Client
- **Testing**: Jasmine, Karma, Cypress
- **State Management**: RxJS (observables)

## Princípios SOLID Aplicados

### Single Responsibility
- Cada serviço tem uma responsabilidade
- Cada componente tem um foco específico

### Open/Closed
- Extensível para novos recursos (modelos, services)
- Fechado para modificações do core

### Liskov Substitution
- Interfaces bem definidas nos DTOs
- Services seguem contratos consistentes

### Interface Segregation
- DTOs específicos para cada operação
- Services expõem apenas métodos necessários

### Dependency Injection
- Injeção de dependências em todos os services
- Facilita testes unitários

## Fluxo de Desenvolvimento

```
1. Criar Entidade (backend/src/entities/)
   ↓
2. Criar DTO (backend/src/dto/)
   ↓
3. Criar Service (backend/src/[feature]/[feature].service.ts)
   ↓
4. Criar Controller (backend/src/[feature]/[feature].controller.ts)
   ↓
5. Criar/Atualizar Gateway (backend/src/kanban.gateway.ts)
   ↓
6. Criar Service Angular (frontend/src/app/services/)
   ↓
7. Criar Componentes (frontend/src/app/components/)
   ↓
8. Adicionar testes (.spec.ts)
   ↓
9. Integrar Socket.io listeners
   ↓
10. Testar com browser
```

## Tratamento de Erros

### Backend
- Exception filters customizados
- Validação de entrada com class-validator
- Try-catch em operações críticas

### Frontend
- Interceptors HTTP para erros
- Toast/snackbar notifications
- User-friendly error messages

## Performance

- Database queries com relacionamentos pré-carregados (eager loading)
- Caching de estado local (BehaviorSubject)
- Lazy loading de módulos Angular
- Compressão de assets em produção
