# 📡 Documentação da API

## Base URL

```
Development: http://localhost:3000/api
Production: https://api.example.com/api
```

---

## Autenticação

Atualmente, a API não requer autenticação. Todos os endpoints são públicos.

*Future: Implementar JWT authentication*

---

## Formato de Resposta

### Sucesso (2xx)
```json
{
  "id": "uuid",
  "title": "Board Title",
  "description": "Board Description",
  "columns": [...],
  "createdAt": "2026-02-17T20:30:00.000Z",
  "updatedAt": "2026-02-17T20:30:00.000Z"
}
```

### Erro (4xx, 5xx)
```json
{
  "statusCode": 400,
  "message": "O título do board é obrigatório",
  "error": "Bad Request"
}
```

---

## 📋 Boards

### Criar Board

```http
POST /api/boards
Content-Type: application/json

{
  "title": "Meu Board",
  "description": "Descrição do board" (opcional)
}
```

**Resposta (201 Created)**
```json
{
  "id": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
  "title": "Meu Board",
  "description": "Descrição do board",
  "columns": [],
  "createdAt": "2026-02-17T20:30:39.000Z",
  "updatedAt": "2026-02-17T20:30:39.000Z"
}
```

### Listar Todos os Boards

```http
GET /api/boards
```

**Resposta (200 OK)**
```json
[
  {
    "id": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
    "title": "Meu Board",
    "description": "Descrição do board",
    "columns": [
      {
        "id": "6ee52249-49ba-4e7f-9fe2-5f36202eceda",
        "title": "To Do",
        "order": 0,
        "boardId": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
        "cards": [...]
      }
    ],
    "createdAt": "2026-02-17T20:30:39.000Z",
    "updatedAt": "2026-02-17T20:30:39.000Z"
  }
]
```

### Obter Board Específico

```http
GET /api/boards/{boardId}
```

**Resposta (200 OK)**
```json
{
  "id": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
  "title": "Meu Board",
  "description": "Descrição do board",
  "columns": [
    {
      "id": "6ee52249-49ba-4e7f-9fe2-5f36202eceda",
      "title": "To Do",
      "order": 0,
      "boardId": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
      "cards": [
        {
          "id": "b8267297-7f78-4490-a443-69043e75403f",
          "title": "Tarefa 1",
          "description": "Descrição da tarefa",
          "order": 0,
          "columnId": "6ee52249-49ba-4e7f-9fe2-5f36202eceda",
          "createdAt": "2026-02-17T20:30:59.000Z",
          "updatedAt": "2026-02-17T20:31:02.000Z"
        }
      ],
      "createdAt": "2026-02-17T20:30:47.000Z",
      "updatedAt": "2026-02-17T20:30:47.000Z"
    }
  ],
  "createdAt": "2026-02-17T20:30:39.000Z",
  "updatedAt": "2026-02-17T20:30:39.000Z"
}
```

### Atualizar Board

```http
PATCH /api/boards/{boardId}
Content-Type: application/json

{
  "title": "Novo Título" (opcional),
  "description": "Nova Descrição" (opcional)
}
```

**Resposta (200 OK)**
```json
{
  "id": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
  "title": "Novo Título",
  "description": "Nova Descrição",
  "columns": [...],
  "createdAt": "2026-02-17T20:30:39.000Z",
  "updatedAt": "2026-02-17T20:31:00.000Z"
}
```

### Deletar Board

```http
DELETE /api/boards/{boardId}
```

**Resposta (200 OK)**
```json
{
  "message": "Board 28aee850-1748-45d9-ace6-9531f8e0ccd3 foi deletado com sucesso"
}
```

---

## 🏗️ Columns

### Criar Coluna

```http
POST /api/boards/{boardId}/columns
Content-Type: application/json

{
  "title": "To Do",
  "order": 0 (opcional)
}
```

**Resposta (201 Created)**
```json
{
  "id": "6ee52249-49ba-4e7f-9fe2-5f36202eceda",
  "title": "To Do",
  "order": 0,
  "boardId": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
  "cards": [],
  "createdAt": "2026-02-17T20:30:47.000Z",
  "updatedAt": "2026-02-17T20:30:47.000Z"
}
```

### Listar Colunas de um Board

```http
GET /api/boards/{boardId}/columns
```

**Resposta (200 OK)**
```json
[
  {
    "id": "6ee52249-49ba-4e7f-9fe2-5f36202eceda",
    "title": "To Do",
    "order": 0,
    "boardId": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
    "cards": [...]
  },
  {
    "id": "acc5b865-bae9-4de2-9ca3-4569e74fca61",
    "title": "In Progress",
    "order": 1,
    "boardId": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
    "cards": []
  }
]
```

### Atualizar Coluna

```http
PATCH /api/columns/{columnId}
Content-Type: application/json

{
  "title": "Novo Título" (opcional),
  "order": 1 (opcional)
}
```

**Resposta (200 OK)**
```json
{
  "id": "6ee52249-49ba-4e7f-9fe2-5f36202eceda",
  "title": "Novo Título",
  "order": 1,
  "boardId": "28aee850-1748-45d9-ace6-9531f8e0ccd3",
  "cards": [...]
}
```

### Deletar Coluna

```http
DELETE /api/columns/{columnId}
```

**Resposta (200 OK)**
```json
{
  "message": "Coluna 6ee52249-49ba-4e7f-9fe2-5f36202eceda foi deletada com sucesso"
}
```

---

## 🎴 Cards

### Criar Card

```http
POST /api/columns/{columnId}/cards
Content-Type: application/json

{
  "title": "Tarefa 1",
  "description": "Descrição da tarefa" (opcional),
  "order": 0 (opcional)
}
```

**Resposta (201 Created)**
```json
{
  "id": "b8267297-7f78-4490-a443-69043e75403f",
  "title": "Tarefa 1",
  "description": "Descrição da tarefa",
  "order": 0,
  "columnId": "6ee52249-49ba-4e7f-9fe2-5f36202eceda",
  "createdAt": "2026-02-17T20:30:59.000Z",
  "updatedAt": "2026-02-17T20:31:02.000Z"
}
```

### Listar Cards de uma Coluna

```http
GET /api/columns/{columnId}/cards
```

**Resposta (200 OK)**
```json
[
  {
    "id": "b8267297-7f78-4490-a443-69043e75403f",
    "title": "Tarefa 1",
    "description": "Descrição da tarefa",
    "order": 0,
    "columnId": "6ee52249-49ba-4e7f-9fe2-5f36202eceda",
    "createdAt": "2026-02-17T20:30:59.000Z",
    "updatedAt": "2026-02-17T20:31:02.000Z"
  }
]
```

### Atualizar Card

```http
PATCH /api/cards/{cardId}
Content-Type: application/json

{
  "title": "Novo Título" (opcional),
  "description": "Nova Descrição" (opcional),
  "order": 1 (opcional),
  "columnId": "new-column-id" (opcional - move para outra coluna)
}
```

**Resposta (200 OK)**
```json
{
  "id": "b8267297-7f78-4490-a443-69043e75403f",
  "title": "Novo Título",
  "description": "Nova Descrição",
  "order": 1,
  "columnId": "new-column-id",
  "createdAt": "2026-02-17T20:30:59.000Z",
  "updatedAt": "2026-02-17T20:31:15.000Z"
}
```

### Deletar Card

```http
DELETE /api/cards/{cardId}
```

**Resposta (200 OK)**
```json
{
  "message": "Cartão b8267297-7f78-4490-a443-69043e75403f foi deletado com sucesso"
}
```

---

## 🔌 WebSocket Events

A aplicação usa Socket.io para sincronização em tempo real. O servidor emite eventos para todos os clientes conectados.

### Eventos de Board

```javascript
// Novo board criado
socket.on('board:created', (board) => {
  console.log('Novo board:', board);
});

// Board atualizado
socket.on('board:updated', (board) => {
  console.log('Board atualizado:', board);
});

// Board deletado
socket.on('board:deleted', ({ id }) => {
  console.log('Board deletado:', id);
});
```

### Eventos de Column

```javascript
// Nova coluna criada
socket.on('column:created', (column) => {
  console.log('Nova coluna:', column);
});

// Coluna atualizada
socket.on('column:updated', (column) => {
  console.log('Coluna atualizada:', column);
});

// Coluna deletada
socket.on('column:deleted', ({ id }) => {
  console.log('Coluna deletada:', id);
});
```

### Eventos de Card

```javascript
// Novo card criado
socket.on('card:created', (card) => {
  console.log('Novo card:', card);
});

// Card atualizado
socket.on('card:updated', (card) => {
  console.log('Card atualizado:', card);
});

// Card movido entre colunas
socket.on('card:moved', (card) => {
  console.log('Card movido:', card);
});

// Card deletado
socket.on('card:deleted', ({ id }) => {
  console.log('Card deletado:', id);
});
```

---

## ⚠️ Códigos de Erro

| Código | Mensagem | Causa |
|--------|----------|-------|
| 400 | Bad Request | Dados de entrada inválidos |
| 404 | Not Found | Recurso não encontrado |
| 422 | Unprocessable Entity | Validação falhou |
| 500 | Internal Server Error | Erro no servidor |

---

## 📊 Exemplos com cURL

### Criar um Board
```bash
curl -X POST http://localhost:3000/api/boards \
  -H "Content-Type: application/json" \
  -d '{"title":"Meu Board","description":"Descrição"}'
```

### Listar todos os Boards
```bash
curl http://localhost:3000/api/boards | jq
```

### Criar uma Coluna
```bash
curl -X POST http://localhost:3000/api/boards/{BOARD_ID}/columns \
  -H "Content-Type: application/json" \
  -d '{"title":"To Do"}'
```

### Criar um Card
```bash
curl -X POST http://localhost:3000/api/columns/{COLUMN_ID}/cards \
  -H "Content-Type: application/json" \
  -d '{"title":"Tarefa 1","description":"Descrição"}'
```

### Mover Card entre Colunas
```bash
curl -X PATCH http://localhost:3000/api/cards/{CARD_ID} \
  -H "Content-Type: application/json" \
  -d '{"columnId":"{NEW_COLUMN_ID}"}'
```

---

## 🎯 Rate Limiting

Atualmente não implementado. Future: Implementar rate limiting com Express Rate Limit.

---

## 📚 Documentação Interativa

Para documentação Swagger (quando implementada):
```
http://localhost:3000/api/docs
```

---

## ✅ Checklist para Testes Manuais

- [ ] Criar um board com sucesso
- [ ] Listar todos os boards
- [ ] Obter um board específico com suas colunas e cards
- [ ] Atualizar um board
- [ ] Deletar um board (e verificar se cards são deletados em cascata)
- [ ] Criar uma coluna em um board
- [ ] Atualizar uma coluna
- [ ] Deletar uma coluna (e verificar se cards são deletados)
- [ ] Criar um card em uma coluna
- [ ] Atualizar um card
- [ ] Mover um card entre colunas
- [ ] Deletar um card
- [ ] Abrir aplicação em 2 abas diferentes
- [ ] Criar um board em uma aba
- [ ] Verificar se aparece em tempo real na outra aba (via WebSocket)
