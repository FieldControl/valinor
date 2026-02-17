# 🐳 GUIA MANUAL - TESTE DOCKER VALINOR

## Pré-requisitos
- ✅ Docker Desktop aberto e rodando (você confirmou que está)
- ✅ Terminal do Mac aberto (use o Terminal ou iTerm2)

---

## COMANDOS PARA EXECUTAR (copie e cole um por um)

### PASSO 1️⃣: Entrar no diretório do projeto
```bash
cd /Users/joaopedrosalles/Documents/Projetos/valinor
```

### PASSO 2️⃣: Verificar que Docker está rodando
```bash
docker ps
```
Deve mostrar uma tabela (pode estar vazia, é ok).

---

### PASSO 3️⃣: Limpar Docker (remover containers/volumes antigos)
```bash
docker-compose down -v
```

Espere terminar (pode demorar alguns segundos).

---

### PASSO 4️⃣: Fazer build das imagens Docker
```bash
docker-compose build
```

⏳ Vai demorar 2-5 minutos (npm install, build Angular/NestJS)

**Esperado**: Deve terminar com `built` ou `cached`

---

### PASSO 5️⃣: Iniciar os containers
```bash
docker-compose up -d
```

**Esperado**:
```
[+] Running 5/5
  ✔ Network valinor_valinor-network Created
  ✔ Volume valinor_postgres_data Created
  ✔ Container valinor-postgres Created
  ✔ Container valinor-backend Created
  ✔ Container valinor-frontend Created
```

---

### PASSO 6️⃣: Verificar status dos containers
```bash
docker-compose ps
```

**Esperado**: Todos devem estar `Up` (running)
```
CONTAINER ID   IMAGE              STATUS
valinor-postgres     Up 10 seconds
valinor-backend      Up 5 seconds
valinor-frontend     Up 5 seconds
```

---

### PASSO 7️⃣: Testar o Backend (aguarde 30 segundos para iniciar)
```bash
curl http://localhost:3000/health
```

**Esperado**:
```json
{"status":"OK","timestamp":"2026-02-17T21:26:35.379Z","uptime":54.76}
```

Se não funcionar ainda, aguarde mais 30s e tente novamente.

---

### PASSO 8️⃣: Testar o Frontend (no navegador)
Abra: **http://localhost:4200**

**Esperado**: Deve aparecer a interface Kanban com:
- 3 colunas (A Fazer, Em Progresso, Concluído) 
- Vários cards para arrastar

---

### ✅ TESTE DE SINCRONIZAÇÃO EM TEMPO REAL
1. Abra **http://localhost:4200** em uma aba
2. Abra **http://localhost:4200** em outra aba (na mesma janela)
3. Arraste um card de uma coluna para outra
4. **Verifique**: O card deve se mover em ambas as abas ao mesmo tempo

---

## 🐛 Se der erro:

### "Connection refused" (erro 111)
```bash
# Backend ainda está iniciando, aguarde 30-60 segundos
curl http://localhost:3000/health
```

### "port already in use"
```bash
# Matam processo que está usando a porta
lsof -i :3000
kill -9 <PID>

# Depois roda novamente
docker-compose up -d
```

### "Image not found"
```bash
# Remove tudo e começa do zero
docker-compose down -v
docker system prune -a -f
docker-compose build --no-cache
docker-compose up -d
```

---

## 📊 Monitor logs em tempo real
```bash
# Todos os containers
docker-compose logs -f

# Apenas backend
docker-compose logs -f backend

# Apenas frontend
docker-compose logs -f frontend
```

---

## ⛔ Para parar tudo
```bash
docker-compose down
```

---

## 🎯 Resumo
Se chegou até aqui e tudo funcionou:

✅ **Backend rodando** (porta 3000)
✅ **Frontend rodando** (porta 4200)  
✅ **Real-time sync via WebSocket** funcionando
✅ **Pronto para fazer commit e abrir PR!**

---

## Próximos passos (quando Docker estiver ok):

```bash
# 1. Fazer commit das mudanças
cd /Users/joaopedrosalles/Documents/Projetos/valinor
git add -A
git commit -m "fix: corrigir Dockerfiles e configuração para PostgreSQL"

# 2. Ver histórico
git log --oneline | head -5

# 3. Abrir PR no GitHub em https://github.com/FieldControl/valinor
```

---

**Avise quando conseguir rodar tudo! 🚀**
