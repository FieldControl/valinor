# ⚙️ Guia de Setup e Instalação

## Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** v18+ ([Download](https://nodejs.org/))
- **npm** v9+ (vem com Node.js)
- **Git** ([Download](https://git-scm.com/))
- **SQLite** (opcional, já vem com Node.js)

### Verificar Versões

```bash
node --version    # v18.x.x ou superior
npm --version     # v9.x.x ou superior
git --version     # 2.x.x ou superior
```

---

## 1️⃣ Clonar o Repositório

```bash
git clone <repository-url>
cd valinor
```

---

## 2️⃣ Instalar Dependências

### Instalar dependências do workspace inteiro
```bash
npm install
```

Isso instalará dependências para:
- Backend (`backend/package.json`)
- Frontend (`frontend/package.json`)
- Root (`package.json`)

### Verificar instalação
```bash
npm ls -depth=0    # Listar pacotes instalados no root
npm ls -w backend  # Backend packages
npm ls -w frontend # Frontend packages
```

---

## 3️⃣ Configuração do Banco de Dados

### Ambiente de Desenvolvimento

O projeto utiliza **SQLite** para desenvolvimento. O banco de dados é criado automaticamente.

### Iniciar com dados de teste

```bash
# Limpar banco de dados (opcional)
rm -f backend/data/kanban.db

# Executar seed (popular dados iniciais)
npm run seed -w backend
```

---

## 4️⃣ Rodar em Desenvolvimento

### Terminal 1 - Backend (porta 3000)

```bash
npm run start -w backend
```

Esperado:
```
[Nest] 12345 - 02/17/2026, 20:30:00 PM     LOG [NestFactory] Starting Nest application...
[Nest] 12345 - 02/17/2026, 20:30:01 PM     LOG [InstanceLoader] DatabaseModule dependencies initialized
[Nest] 12345 - 02/17/2026, 20:30:01 PM     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 12345 - 02/17/2026, 20:30:01 PM     LOG [NestApplication] Nest application successfully started
```

Teste com:
```bash
curl http://localhost:3000/boards | jq
```

### Terminal 2 - Frontend (porta 4200)

```bash
npm run start -w frontend
```

Esperado:
```
✔ Compiled successfully.
✔ Index html generation complete.
```

Acesse em: **http://localhost:4200**

---

## 5️⃣ Rodar Testes

### Testes Unitários - Backend

```bash
npm run test -w backend
```

Com cobertura:
```bash
npm run test:cov -w backend
```

### Testes Unitários - Frontend

```bash
npm run test -w frontend
```

### Testes E2E - Cypress

```bash
# Modo interativo (útil para desenvolvimento)
npm run e2e:open -w frontend

# Modo headless (automation)
npm run e2e -w frontend

# Modo headed (vê a execução)
npm run e2e:headed -w frontend
```

---

## 6️⃣ Build para Produção

### Backend

```bash
npm run build -w backend
```

Gera pasta `backend/dist/` com código compilado.

### Frontend

```bash
npm run build -w frontend
```

Gera pasta `frontend/dist/` com código otimizado.

---

## 7️⃣ Verificar Portas e Saúde

### Verificar se portas estão abertas

```bash
# Verificar Backend (3000)
lsof -i :3000

# Verificar Frontend (4200)
lsof -i :4200
```

### Health Check API

```bash
curl http://localhost:3000/health  # Se implementado
curl http://localhost:3000/boards  # Endpoint de teste
```

---

## 8️⃣ Troubleshooting

### ❌ Erro: "Port 3000 already in use"

```bash
# Matar processo usando porta 3000
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Ou especificar outra porta
PORT=3001 npm run start -w backend
```

### ❌ Erro: "Module not found"

```bash
# Limpar cache e reinstalar
rm -rf node_modules package-lock.json
npm install
```

### ❌ Erro: "Database is locked"

```bash
# Remover arquivo de banco de dados e recriá-lo
rm -f backend/data/kanban.db
npm run seed -w backend
```

### ❌ Erro: "Cannot find module '@nestjs/...'"

```bash
# Instalar dependências específicas do backend
cd backend
npm install
cd ..
```

### ❌ Compilação falha com TypeScript

```bash
# Limpar build e tentar novamente
npm run build -w backend --clean
npm run build -w frontend --clean
```

---

## 9️⃣ Verificação Completa

```bash
#!/bin/bash
echo "🔍 Verificando setup..."

echo "✓ Node.js"
node --version

echo "✓ npm"
npm --version

echo "✓ Git"
git --version

echo "✓ Dependências Backend"
npm ls -w backend @nestjs/core --depth=0

echo "✓ Dependências Frontend"
npm ls -w frontend @angular/core --depth=0

echo "✓ Compilação Backend"
npm run build -w backend

echo "✓ Compilação Frontend"
npm run build -w frontend

echo "✓ Testes Backend"
npm run test -w backend -- --passWithNoTests

echo "✓ Testes Frontend"
npm run test -w frontend -- --passWithNoTests --browsers=ChromeHeadless

echo "✅ Setup completo!"
```

---

## 🔟 Estrutura de Dados Inicial

Após rodar o seed, o banco terá:

```json
{
  "board": {
    "id": "uuid",
    "title": "Meu Primeiro Board",
    "description": "Descrição do board",
    "columns": [
      {
        "id": "uuid",
        "title": "To Do",
        "boardId": "parent-id",
        "cards": [
          {
            "id": "uuid",
            "title": "Tarefa 1",
            "description": "Descrição",
            "columnId": "parent-id"
          }
        ]
      }
    ]
  }
}
```

---

## 1️⃣1️⃣ Variáveis de Ambiente

### Backend (`.env` - opcional)

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=password
DATABASE_NAME=kanban

# Server
PORT=3000
NODE_ENV=development

# Socket.io
SOCKET_PORT=3000
SOCKET_CORS_ORIGIN=http://localhost:4200
```

### Frontend (`.env` - opcional)

```env
NG_APP_API_URL=http://localhost:3000/api
NG_APP_SOCKET_URL=http://localhost:3000
```

---

## 1️⃣2️⃣ Desenvolvimento com Watch Mode

### Backend com auto-reload

```bash
npm run start:dev -w backend
```

### Frontend com auto-reload

```bash
npm run start -w frontend  # Já é watch mode por padrão
```

### Lint automático

```bash
npm run lint -w backend  -- --fix
npm run lint -w frontend -- --fix
```

---

## 1️⃣3️⃣ Scripts Úteis

```bash
# Limpar tudo e reinstalar
npm run clean-install() {
  rm -rf node_modules package-lock.json
  rm -rf backend/dist backend/node_modules
  rm -rf frontend/dist frontend/node_modules
  npm install
}

# Build e teste
npm run ci() {
  npm run build -w backend
  npm run build -w frontend
  npm run test -w backend
  npm run test -w frontend
}

# Resetar banco de dados
npm run reset-db() {
  rm -f backend/data/kanban.db
  npm run seed -w backend
}
```

---

## ✅ Checklist Final

- [ ] Node.js v18+ instalado
- [ ] npm v9+ instalado
- [ ] Repositório clonado
- [ ] `npm install` executado com sucesso
- [ ] Backend compilado com sucesso
- [ ] Frontend compilado com sucesso
- [ ] Backend rodando na porta 3000
- [ ] Frontend rodando na porta 4200
- [ ] Testes de backend passando
- [ ] Testes de frontend passando
- [ ] Aplicação acessível em http://localhost:4200

---

## 📚 Próximas Etapas

- Leia [ARCHITECTURE.md](ARCHITECTURE.md) para entender a estrutura
- Consulte [API.md](API.md) para documentação dos endpoints
- Veja [CONTRIBUTING.md](CONTRIBUTING.md) para guias de desenvolvimento
