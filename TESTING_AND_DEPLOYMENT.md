# 🚀 Guia Prático: Teste → Deploy → PR

Este guia detalha os próximos passos para completar a entrevista da Field Control.

---

## ✅ **PASSO 1: Iniciar Docker Desktop**

### No macOS:
```bash
# Opção 1: Via Spotlight
cmd + space → "Docker" → Enter

# Opção 2: Via Terminal
open /Applications/Docker.app

# Verificar se está rodando (aguarde ~1 minuto)
docker --version
docker ps
```

**Esperado:** `Docker version XX.X.X`

---

## ✅ **PASSO 2: Testar Localmente**

Depois que Docker está rodando:

```bash
# Entrar no diretório do projeto
cd ~/Documents/Projetos/valinor

# Iniciar tudo (vai levar ~3-5 minutos na primeira vez)
./scripts/docker.sh start

# Em outro terminal, verificar saúde
./scripts/docker.sh health
```

**Esperado:**
```
✓ Backend: OK (http://localhost:3000)
✓ Frontend: OK (http://localhost:4200)
✓ PostgreSQL: OK
✓ Nginx: OK (http://localhost:80)
```

### Testar Endpoints:

```bash
# Terminal 3: Health check
curl http://localhost:3000/health
# Resposta: {"status":"OK","timestamp":"2026-02-17T...","uptime":XX.XX}

# Testar API
curl http://localhost:3000/boards
# Resposta: [] ou [lista de boards]

# Testar Frontend
open http://localhost:4200
# Esperado: Aplicação Kanban rodando
```

### Ver Logs:

```bash
# Terminal separado para logs
./scripts/docker.sh logs backend
./scripts/docker.sh logs frontend
./scripts/docker.sh logs postgres
```

---

## ✅ **PASSO 3: Parar e Fazer Commit**

```bash
# Parar os serviços
./scripts/docker.sh stop

# Fazer commit
git add -A
git commit -m "feat: add docker infrastructure for local dev and production deployment

- Create Dockerfiles for backend (NestJS) and frontend (Angular)
- Add docker-compose.yml with PostgreSQL, services, and networking
- Add nginx.conf as reverse proxy with Socket.io support
- Create .env.example with all required environment variables
- Add deployment guide for AWS (Elastic Beanstalk, ECS, AppRunner)
- Add GitHub Actions CI/CD pipeline
- Add docker.sh helper script for easy development
- Support for local testing and AWS deployment"

# Ver commits
git log --oneline | head -5
```

---

## ✅ **PASSO 4: Configurar AWS (15 minutos)**

### 4.1 Criar Conta AWS (se não tiver)

1. Ir para: https://aws.amazon.com
2. Clicar "Create AWS Account"
3. Preencher dados pessoais
4. Adicionar cartão de crédito (não será cobrado, é free tier)
5. Verificar email

### 4.2 Configurar AWS CLI

```bash
# Instalar AWS CLI
brew install awscli

# Configurar credenciais
aws configure

# Será solicitado:
# AWS Access Key ID: [sua-access-key]
# AWS Secret Access Key: [sua-secret-key]
# Default region: us-east-1
# Default output format: json

# Verificar configuração
aws sts get-caller-identity
# Resposta: {"UserId": "...", "Account": "123456789000", "Arn": "arn:aws:iam::..."}
```

### 4.3 Criar RDS PostgreSQL (FREE TIER)

```bash
# Via AWS CLI
aws rds create-db-instance \
  --db-instance-identifier valinor-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 15.3 \
  --master-username valinor_admin \
  --master-user-password "seu-password-seguro" \
  --allocated-storage 20 \
  --storage-type gp2 \
  --db-name valinor_db \
  --backup-retention-period 7

# Ou via Console: https://aws.amazon.com/rds/
# - Criar Database → PostgreSQL
# - Salvaguarda: db.t3.micro (free tier)
# - Username: valinor_admin
# - Database: valinor_db
```

### 4.4 Criar ECR Repositories

```bash
# Backend
aws ecr create-repository \
  --repository-name valinor-backend \
  --region us-east-1

# Frontend
aws ecr create-repository \
  --repository-name valinor-frontend \
  --region us-east-1

# Salvar as URIs (você vai precisar)
aws ecr describe-repositories --region us-east-1
```

---

## ✅ **PASSO 5: Deploy na AWS (Elastic Beanstalk - MAIS FÁCIL)**

### 5.1 Instalar EB CLI

```bash
pip install awsebcli --upgrade --user
```

### 5.2 Inicializar Elastic Beanstalk

```bash
cd ~/Documents/Projetos/valinor

# Inicializar
eb init -p docker valinor --region us-east-1

# Será perguntado:
# Do you want to set up SSH? → y
# Select a key pair → [selecionar ou criar nova]
```

### 5.3 Criar Ambiente e Deploy

```bash
# Criar ambiente (vai levar ~10 minutos na primeira vez)
eb create valinor-prod \
  --instance-type t3.small \
  --envvars NODE_ENV=production,DB_HOST="seu-rds-endpoint",DB_USER="valinor_admin",DB_PASSWORD="sua-senha",DB_NAME="valinor_db",JWT_SECRET="$(openssl rand -base64 32)",CORS_ORIGIN="https://seu-dominio.com"

# Ou fazer deploy em outro terminal enquanto aguarda
eb deploy

# Abrir a aplicação no navegador
eb open

# Ver status
eb status

# Ver logs
eb logs --all
```

### 5.4 Configurar Domínio (Opcional)

```bash
# Obter URL do EB
eb info

# Exemplo: http://valinor-prod.elasticbeanstalk.com

# Para usar domínio customizado:
# 1. Comprar domínio (Route 53, GoDaddy, etc)
# 2. Apontar para EB via CNAME record
# 3. Configurar SSL (AWS Certificate Manager)
```

---

## ✅ **PASSO 6: Verificar Deploy**

```bash
# Frontend (Nginx serving Angular)
open "$(eb open --print-url)"

# Backend API
curl "$(eb open --print-url)/api/boards"

# Health check
curl "$(eb open --print-url)/health"

# Logs em tempo real
eb logs -a --stream
```

---

## ✅ **PASSO 7: Abrir Pull Request**

### 7.1 Criar Branch

```bash
# Certificar que está na master/main
git branch

# Criar branch para PR (opcional)
git checkout -b feature/kanban-implementation

# Ou fazer PR direto da master
```

### 7.2 Push para GitHub

```bash
git push origin master
# ou
git push origin feature/kanban-implementation
```

### 7.3 Abrir PR no GitHub

1. Ir para: https://github.com/FieldControl/valinor
2. Clicar "New Pull Request"
3. Selecionar seu branch
4. Preencher template com as respostas às perguntas

---

## 📝 **PASSO 8: Responder Perguntas do PR**

Copiar e preencher no PR description:

```markdown
## 💻 Decisões Técnicas

### Ferramentas e Bibliotecas Utilizadas

- **Backend**: NestJS + TypeORM + Socket.io
- **Frontend**: Angular 18 + RxJS + Angular CDK
- **Database**: PostgreSQL (produção) / SQLite (desenvolvimento)
- **Containerization**: Docker + docker-compose
- **CI/CD**: GitHub Actions
- **Deployment**: AWS Elastic Beanstalk

### Por que essas tecnologias?

1. **NestJS**: 
   - Arquitetura escalável e bem estruturada
   - Suporte nativo a decorators e injeção de dependências
   - Excelente para APIs REST e WebSockets
   - Grande comunidade

2. **Angular 18**:
   - Framework robusto e maduro
   - TypeScript nativo
   - Roteamento e HTTP client inclusos
   - Testes integrados (Jasmine/Karma)

3. **Socket.io**:
   - Sincronização em tempo real
   - Fallback para polling se WebSocket não disponível
   - Fácil implementação no NestJS

4. **TypeORM**:
   - Suporte a múltiplos bancos (SQLite, PostgreSQL, MySQL)
   - Migrations facilitadas
   - Relacionamentos tipados

5. **Docker**:
   - Desenvolvimento local consistente
   - Deploy reproduzível
   - Isolamento de dependências

### Princípios de Engenharia de Software

1. **SOLID Principles**:
   - Single Responsibility: Controllers, Services, Entities separados
   - Open/Closed: Extender behaviors sem modificar código existente
   - Liskov Substitution: Mock repositories seguem interface real
   - Interface Segregation: DTOs e Entities bem definidos
   - Dependency Inversion: Injeção de dependências via NestJS

2. **Design Patterns**:
   - Service Layer: Lógica de negócio isolada
   - Repository Pattern: Abstração do acesso a dados
   - DTO Pattern: Validação e transformação de dados
   - Observer Pattern: RxJS observables para reatividade
   - Singleton: Services do NestJS

3. **Clean Code**:
   - Nomenclatura clara e consistente
   - Funções pequenas e focadas
   - Comentários JSDoc em funções públicas
   - Código auto-explicativo

4. **Testing**:
   - 24 arquivos .spec.ts (testes unitários)
   - Cobertura de services, components e controllers
   - Mock repositories e Http client
   - E2E tests com Cypress

5. **Continuous Integration/Deployment**:
   - GitHub Actions pipeline automático
   - Testes rodando em cada push/PR
   - Docker build automatizado
   - Deploy automático para AWS

### Desafios e Soluções

#### Desafio 1: WebSocket + Monorepo
**Problema**: Configurar Socket.io no NestJS com múltiplos modules dependendo do gateway
**Solução**: Criar module separado (KanbanGatewayModule) que é importado após DatabaseModule

#### Desafio 2: TypeScript Strict Mode
**Problema**: Erros de tipagem com async/await e event emitters
**Solução**: Usar type assertions corretas e testar tipos em tempo de build

#### Desafio 3: Sincronização em Tempo Real
**Problema**: Manter estado sincronizado entre múltiplos clientes
**Solução**: Emitir eventos para todos clientes via Socket.io broadcast

#### Desafio 4: Desenvolvimento Local vs Produção
**Problema**: Diferentes configurações de banco de dados
**Solução**: Suportar ambos SQLite (dev) e PostgreSQL (prod) via variáveis de ambiente

### O que Pode Ser Melhorado

1. **Autenticação e Autorização**
   - Implementar JWT com refresh tokens
   - Role-based access control (RBAC)
   - Controle de quem pode editar cada board

2. **Validação Avançada**
   - Validar tamanho máximo de titles
   - Limitar quantidade de cards por coluna
   - Detecção de duplicadas

3. **Performance**
   - Implementar pagination para muitos cards
   - Cache com Redis
   - Lazy loading de dados

4. **Features**
   - Drag-and-drop melhorado (com preview)
   - Undo/Redo funcionalities
   - Histórico de atividades
   - Temas escuro/claro

5. **Monitoramento**
   - Sentry para error tracking
   - DataDog ou New Relic para APM
   - CloudWatch dashboards para AWS

6. **Testing**
   - Aumentar cobertura para 95%+
   - Integration tests com banco de dados real
   - Load testing com Locust

### Estrutura do Projeto

```
valinor/
├── backend/
│   ├── src/
│   │   ├── boards/       # CRUD de boards
│   │   ├── columns/      # CRUD de colunas
│   │   ├── cards/        # CRUD de cards
│   │   ├── dto/          # Data Transfer Objects
│   │   ├── entities/     # TypeORM entities
│   │   ├── kanban.gateway.ts  # WebSocket events
│   │   └── main.ts       # Entry point
│   ├── test/             # E2E tests (NestJS)
│   └── Dockerfile        # Build multiestágio
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/  # Dashboard, Board, Column, Card
│   │   │   ├── services/    # API, Board, Socket
│   │   │   └── models/      # Kanban model
│   │   └── styles.scss   # Estilos globais
│   ├── cypress/          # E2E tests
│   └── Dockerfile        # Build + Nginx
├── docker-compose.yml    # Orquestração local
├── nginx.conf           # Proxy reverso
├── DEPLOYMENT.md        # Guia AWS
└── CONTRIBUTING.md      # Guia contribuição

Total: 56 TypeScript files, 24 test files, 1500+ linhas de documentação
```

### Como Testar

```bash
# Local
./scripts/docker.sh start
# Acessar http://localhost:4200

# Backend API
curl http://localhost:3000/boards

# Tests
npm run test -w backend
npm run test -w frontend

# Build para produção
docker-compose build

# E2E tests
npm run e2e -w frontend
```

### Deploy na AWS

Já configurado e pronto:
1. Elastic Beanstalk (easiest)
2. ECS + Fargate (more scalable)
3. AppRunner (automated)

Ver [DEPLOYMENT.md](DEPLOYMENT.md) para instruções completas.

---

**Obrigado pela oportunidade!** 🚀
```

### 7.4 Submeter PR

1. Preencher título: `feat: implement kanban board with real-time sync`
2. Preencher descrição com respostas acima
3. Clicar "Create Pull Request"

---

## 📊 **Checklist de Conclusão**

- [ ] Docker iniciado e testado localmente
- [ ] `.env` criado
- [ ] Commit de docker infrastructure feito
- [ ] Conta AWS criada
- [ ] AWS CLI configurada
- [ ] RDS PostgreSQL criado
- [ ] ECR repositories criados
- [ ] EB CLI instalado
- [ ] Aplicação deployada no EB
- [ ] PR aberto no GitHub FieldControl/valinor
- [ ] Respostas preenchidas no PR
- [ ] Aguardando feedback

---

## 🔗 **URLs Importantes**

- **GitHub PR**: https://github.com/FieldControl/valinor/pulls
- **AWS Console**: https://console.aws.amazon.com/
- **EB Console**: https://console.aws.amazon.com/elasticbeanstalk/
- **RDS Console**: https://console.aws.amazon.com/rds/

---

**Está pronto? Vamos começar!** 🚀
