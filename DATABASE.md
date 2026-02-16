# Banco de Dados - Configuração e Persistência

## 📊 Visão Geral

O projeto Valinor Kanban utiliza **SQLite com persistência em arquivo** para armazenar dados. A configuração é flexível e suporta diferentes ambientes (desenvolvimento, teste, produção).

---

## 🏗️ Arquitetura do Banco de Dados

### Entidades

```
Board (Quadro)
├── Columns (Colunas)
│   └── Cards (Cartões)
```

### Diagrama ER

```sql
┌──────────────────┐
│     Board        │
├──────────────────┤
│ id (PK)          │
│ title            │
│ description      │
│ createdAt        │
│ updatedAt        │
└──────────────────┘
        ↓ 1:N
┌──────────────────┐
│     Column       │
├──────────────────┤
│ id (PK)          │
│ title            │
│ boardId (FK)     │
│ createdAt        │
│ updatedAt        │
└──────────────────┘
        ↓ 1:N
┌──────────────────┐
│      Card        │
├──────────────────┤
│ id (PK)          │
│ title            │
│ description      │
│ columnId (FK)    │
│ createdAt        │
│ updatedAt        │
└──────────────────┘
```

---

## 🔧 Configuração

### Arquivo .env

Crie um arquivo `.env` na raiz da pasta `backend`:

```bash
# Variáveis de ambiente para desenvolvimento

# Ambiente
NODE_ENV=development

# Banco de dados
DATABASE_TYPE=sqlite
DATABASE_PATH=./database.sqlite
DATABASE_SYNCHRONIZE=true
DATABASE_LOGGING=false

# Servidor
PORT=3000
APP_URL=http://localhost:3000

# CORS
CORS_ORIGIN=http://localhost:4200
```

### Variáveis Suportadas

| Variável | Valor Padrão | Descrição |
|----------|--------------|-----------|
| `NODE_ENV` | `development` | Ambiente (development, test, production) |
| `DATABASE_TYPE` | `sqlite` | Tipo de banco de dados |
| `DATABASE_PATH` | `./database.sqlite` | Caminho do arquivo SQLite |
| `DATABASE_SYNCHRONIZE` | `true` | Auto-sincronizar schema (apenas dev) |
| `DATABASE_LOGGING` | `false` | Log de queries SQL |
| `PORT` | `3000` | Porta do servidor |
| `CORS_ORIGIN` | `http://localhost:4200` | URL do frontend |

---

## 📝 Scripts de Banco de Dados

### 1. Seed (Gerar Dados Iniciais)

```bash
npm run db:seed
```

Cria dados iniciais:
- 3 boards de exemplo
- 8 colunas (padrão: Backlog, Em Desenvolvimento, Em Testes, Pronto)
- 6 cards de exemplo

**Saída esperada:**
```
✅ Conexão com banco de dados estabelecida
✅ Banco de dados limpo e sincronizado
✅ 3 boards criados
✅ 8 colunas criadas
✅ 6 cards criados
🎉 Seed concluído com sucesso!
```

### 2. Cleanup (Limpar Banco)

```bash
npm run db:cleanup
```

Remove o arquivo do banco de dados (`database.sqlite`).

**Saída esperada:**
```
✅ Banco de dados removido: /Users/.../database.sqlite
🎉 Cleanup concluído!
```

### 3. Reset (Limpar + Seed)

```bash
npm run db:reset
```

Remove o banco antigo e cria um novo com dados iniciais. **Ideal para desenvolvimento**.

---

## 🚀 Começando

### Setup Inicial

```bash
# 1. Instalar dependências
cd backend
npm install

# 2. Criar arquivo .env
cp .env.example .env
# Editar .env se necessário

# 3. Gerar dados iniciais
npm run db:seed

# 4. Iniciar o servidor
npm start

# Servidor rodando em http://localhost:3000
```

### Desenvolvimento

Durante o desenvolvimento, se precisar limpar os dados:

```bash
# Limpar e recriar banco
npm run db:reset

# Ou apenas limpar (sem seed)
npm run db:cleanup

# Depois criar novos dados com seed
npm run db:seed
```

---

## 📋 Modo de Sincronização (Development)

Em desenvolvimento, `DATABASE_SYNCHRONIZE=true` faz o TypeORM:

✅ Criar tabelas automaticamente  
✅ Sincronizar schema com as entidades  
✅ Permitir mudanças rápidas sem migrations  

⚠️ **Nunca use em produção!** Use migrations ao invés.

---

## 🔒 Produção

Para produção, recomenda-se:

### 1. Usar variáveis de ambiente

```bash
NODE_ENV=production
DATABASE_PATH=/var/lib/myapp/database.sqlite
DATABASE_SYNCHRONIZE=false  # Desabilitar auto-sync
DATABASE_LOGGING=false
```

### 2. Usar Migrations (recomendado)

```bash
npm install typeorm
```

Criar migrations:

```bash
npx typeorm migration:create src/migrations/InitialSchema
```

Executar migrations:

```bash
npx typeorm migration:run
```

### 3. Backup Regular

```bash
# Fazer backup do banco
cp database.sqlite database.sqlite.backup.$(date +%Y%m%d)
```

### 4. Usar PostgreSQL (opcional)

Para aplicações maiores, considere PostgreSQL:

```bash
npm install pg
```

Atualizar `.env`:

```
DATABASE_TYPE=postgres
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=user
DATABASE_PASSWORD=password
DATABASE_NAME=valinor_kanban
```

---

## 🧪 Testes

Para testes, o banco usa `:memory:` (em memória):

```bash
NODE_ENV=test npm test
```

Cada teste:
- ✅ Começa com banco limpo
- ✅ Não afeta dados em desenvolvimento
- ✅ Executa rapidamente

---

## 📊 Verificar Dados

### Via SQLite CLI

```bash
# Conectar ao banco
sqlite3 database.sqlite

# Ver tabelas
.tables

# Ver schema
.schema board

# Consultar dados
SELECT * FROM board;
SELECT * FROM column;
SELECT * FROM card;

# Sair
.quit
```

### Via TypeORM

O TypeORM já está configurado em [database.module.ts](./backend/src/database/database.module.ts).

Entidades:
- [board.entity.ts](./backend/src/entities/board.entity.ts)
- [column.entity.ts](./backend/src/entities/column.entity.ts)
- [card.entity.ts](./backend/src/entities/card.entity.ts)

---

## 🐛 Troubleshooting

### Erro: "database.sqlite is locked"

O banco está sendo usado por outro processo.

```bash
# Matar outro servidor
pkill -f "npm start"

# Tentar novamente
npm start
```

### Erro: "ENOENT: no such file or directory"

O arquivo `.env` não foi encontrado. Crie um:

```bash
cp .env.example .env
```

### Dados estão vazios

Fazer seed dos dados:

```bash
npm run db:seed
```

### Necesário resetar tudo

```bash
npm run db:reset
```

---

## 📌 Boas Práticas

1. ✅ **Usar .env.example** como template
2. ✅ **Nunca commitar .env** (já está em .gitignore)
3. ✅ **Manter database.sqlite em .gitignore**
4. ✅ **Fazer backup antes de mudanças grandes**
5. ✅ **Usar migrations em produção**
6. ✅ **Testar seed script regularmente**

---

## 📚 Referência

- [TypeORM Docs](https://typeorm.io/)
- [SQLite Docs](https://www.sqlite.org/docs.html)
- [NestJS Database Docs](https://docs.nestjs.com/techniques/database)

---

**Versão:** 1.0  
**Data de Atualização:** 16 de Fevereiro de 2026  
**Mantido por:** João Pedro Salles
