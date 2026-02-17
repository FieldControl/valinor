# 🚀 Guia de Deploy em AWS

Este guia descreve como fazer deploy da aplicação Valinor em AWS.

---

## 📋 Pré-requisitos

- [ ] Conta AWS ativa
- [ ] AWS CLI configurado (`aws configure`)
- [ ] Docker instalado localmente
- [ ] Repositório Git com código commitado

---

## 🏗️ Opção 1: AWS Elastic Beanstalk (Recomendado para iniciantes)

### Passo 1: Instalar EB CLI

```bash
pip install awsebcli
```

### Passo 2: Inicializar Elastic Beanstalk

```bash
# No diretório raiz do projeto
eb init -p docker valinor --region us-east-1
```

### Passo 3: Criar arquivo `.ebextensions`

```bash
mkdir -p .ebextensions
```

Criar arquivo `.ebextensions/01_docker.config`:

```yaml
option_settings:
  aws:elasticbeanstalk:application:environment:
    RDS_DB_NAME: valinor_db
    RDS_USERNAME: valinor_admin
    RDS_HOSTNAME: <seu-rds-endpoint>
    RDS_PORT: 5432
    RDS_PASSWORD: <sua-senha-segura>
    NODE_ENV: production
    JWT_SECRET: <gere-uma-secret-segura>
    CORS_ORIGIN: <seu-dominio>

  aws:ec2:instances:
    InstanceTypes: t3.small

  aws:elasticbeanstalk:command:
    IgnoreHealthCheck: false

  aws:elasticbeanstalk:healthreporting:system:
    SystemType: enhanced
    EnhancedHealthAuthEnabled: true
```

### Passo 4: Criar banco RDS

Vá para **AWS Console** → **RDS** → **Create Database** → **PostgreSQL**

```
- Engine: PostgreSQL 15+
- Instance class: db.t3.micro (free tier)
- Storage: 20 GB
- Master username: valinor_admin
- Master password: <gere-uma-senha-forte>
- Database name: valinor_db
```

Salve endpoint, usuário e senha.

### Passo 5: Deploy

```bash
# Criar ambiente
eb create valinor-prod --instance-type t3.small

# Ou deploy em ambiente existente
eb deploy

# Abrir a aplicação
eb open

# Ver logs
eb logs
```

---

## 🐳 Opção 2: Amazon ECS com Fargate

### Passo 1: Criar repositório ECR

```bash
# Backend
aws ecr create-repository \
  --repository-name valinor-backend \
  --region us-east-1

# Frontend
aws ecr create-repository \
  --repository-name valinor-frontend \
  --region us-east-1
```

### Passo 2: Login no ECR

```bash
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin <seu-account-id>.dkr.ecr.us-east-1.amazonaws.com
```

### Passo 3: Build e Push das imagens

```bash
# Backend
docker build -f backend/Dockerfile -t valinor-backend .
docker tag valinor-backend:latest <seu-account-id>.dkr.ecr.us-east-1.amazonaws.com/valinor-backend:latest
docker push <seu-account-id>.dkr.ecr.us-east-1.amazonaws.com/valinor-backend:latest

# Frontend
docker build -f frontend/Dockerfile -t valinor-frontend .
docker tag valinor-frontend:latest <seu-account-id>.dkr.ecr.us-east-1.amazonaws.com/valinor-frontend:latest
docker push <seu-account-id>.dkr.ecr.us-east-1.amazonaws.com/valinor-frontend:latest
```

### Passo 4: Criar cluster ECS

```bash
# Criar VPC (ou usar existente)
aws ec2 create-vpc --cidr-block 10.0.0.0/16

# Criar cluster
aws ecs create-cluster --cluster-name valinor-cluster --region us-east-1

# Criar task definition
# Veja exemplo em aws-ecs-task-definition.json
```

### Passo 5: Criar Load Balancer

```bash
# Application Load Balancer
aws elbv2 create-load-balancer \
  --name valinor-alb \
  --subnets <subnet-1> <subnet-2> \
  --security-groups <sg-id>
```

---

## 🔨 Opção 3: AWS AppRunner (Mais simples)

### Passo 1: Conectar repositório GitHub

1. Vá para **AWS Console** → **App Runner**
2. Clique em **Create an App Runner service**
3. Selecione **Container registry** → **Amazon ECR**
4. Selecione repositório `valinor-backend` ou `valinor-frontend`

### Passo 2: Configurar serviço

```
- Port: 3000 (backend) ou 80 (frontend)
- Environment variables:
  DB_HOST=<seu-rds-endpoint>
  DB_USER=valinor_admin
  DB_NAME=valinor_db
  NODE_ENV=production
```

### Passo 3: Deploy

```bash
# Criar serviço via CLI
aws apprunner create-service \
  --service-name valinor-backend \
  --source-configuration '{"ImageRepository":{"ImageIdentifier":"<seu-account>.dkr.ecr.us-east-1.amazonaws.com/valinor-backend:latest","ImageRepositoryType":"ECR"}}'
```

---

## 🗄️ Configurar RDS PostgreSQL

### Via Console AWS

1. **RDS** → **Create database** → **PostgreSQL**
2. Configurar:
   - **Engine**: PostgreSQL 15+
   - **Version**: Latest stable
   - **DB instance class**: db.t3.micro (free tier)
   - **Storage**: 20 GB, gp2
   - **Master username**: valinor_admin
   - **Master password**: <gere com: `openssl rand -base64 32`>
   - **Database name**: valinor_db
   - **Backup retention**: 7 days
   - **Encryption**: Enable
   - **Performance Insights**: Disable (free tier)

### Via AWS CLI

```bash
aws rds create-db-instance \
  --db-instance-identifier valinor-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version '15.3' \
  --master-username valinor_admin \
  --master-user-password $(openssl rand -base64 32) \
  --allocated-storage 20 \
  --storage-type gp2 \
  --db-name valinor_db \
  --backup-retention-period 7 \
  --no-publicly-accessible \
  --storage-encrypted
```

---

## 📊 Variáveis de Ambiente em Produção

### Backend

```bash
# Database
DB_HOST=<seu-rds-endpoint>.rds.amazonaws.com
DB_PORT=5432
DB_USER=valinor_admin
DB_PASSWORD=<sua-senha>
DB_NAME=valinor_db

# App
NODE_ENV=production
CORS_ORIGIN=https://seu-dominio.com

# Security
JWT_SECRET=<gere com: openssl rand -base64 64>

# Logging
LOG_LEVEL=info
```

### Frontend

```bash
VITE_API_URL=https://api.seu-dominio.com
VITE_SOCKET_URL=wss://api.seu-dominio.com
```

---

## 🔒 Security Best Practices

### 1. Usar AWS Secrets Manager

```bash
# Backend database password
aws secretsmanager create-secret \
  --name valinor/db-password \
  --secret-string $(openssl rand -base64 32)

# JWT secret
aws secretsmanager create-secret \
  --name valinor/jwt-secret \
  --secret-string $(openssl rand -base64 64)
```

### 2. Configurar Security Groups

```bash
# RDS Security Group - permitir apenas da app
aws ec2 authorize-security-group-ingress \
  --group-id sg-xxxxx \
  --protocol tcp \
  --port 5432 \
  --source-security-group-id sg-app

# ALB Security Group - permitir HTTP/HTTPS
aws ec2 authorize-security-group-ingress \
  --group-id sg-alb \
  --protocol tcp \
  --port 80 \
  --cidr 0.0.0.0/0

aws ec2 authorize-security-group-ingress \
  --group-id sg-alb \
  --protocol tcp \
  --port 443 \
  --cidr 0.0.0.0/0
```

### 3. Configurar CloudFront (CDN)

Para servir frontend com cache e HTTPS:

1. **CloudFront** → **Create distribution**
2. Origin: ALB ou S3 (se for SPA)
3. Behavior: Cache com gzip habilitado
4. HTTPS: Use certificate manager

---

## 📈 Monitoramento

### CloudWatch Logs

```bash
# Ver logs do backend
aws logs tail /aws/elasticbeanstalk/valinor-prod --follow

# Criar alarme de erro
aws cloudwatch put-metric-alarm \
  --alarm-name valinor-backend-errors \
  --alarm-description "Alert on backend errors" \
  --metric-name ErrorCount \
  --namespace AWS/ECS \
  --statistic Sum \
  --period 300 \
  --threshold 10 \
  --comparison-operator GreaterThanThreshold
```

### Application Performance Monitoring (APM)

#### Usar X-Ray

```bash
# No backend (NestJS)
npm install @aws-sdk/client-xray @aws-sdk/xray-sdk-core

# No main.ts
import { captureAPIGatewayV2Client } from '@aws-sdk/xray-sdk-core';
```

#### Usar DataDog ou New Relic

Requer conta paga, mas oferece melhor observabilidade.

---

## 🚀 CI/CD com GitHub Actions

Criar arquivo `.github/workflows/deploy.yml`:

```yaml
name: Deploy to AWS

on:
  push:
    branches: [main, master]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1

      - name: Login to ECR
        run: |
          aws ecr get-login-password --region us-east-1 | \
            docker login --username AWS --password-stdin ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com

      - name: Build and push backend
        run: |
          docker build -f backend/Dockerfile -t ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com/valinor-backend:latest .
          docker push ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com/valinor-backend:latest

      - name: Build and push frontend
        run: |
          docker build -f frontend/Dockerfile -t ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com/valinor-frontend:latest .
          docker push ${{ secrets.AWS_ACCOUNT_ID }}.dkr.ecr.us-east-1.amazonaws.com/valinor-frontend:latest

      - name: Deploy with EB
        run: |
          eb deploy valinor-prod
```

---

## 🧪 Testar Deploy Localmente

```bash
# Build images
docker-compose build

# Subir stack
docker-compose up -d

# Testar
curl http://localhost/api/boards
curl http://localhost:4200

# Ver logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Derrubar
docker-compose down -v
```

---

## 🐛 Troubleshooting

### Backend não conecta ao RDS

```bash
# Verificar security group
aws ec2 describe-security-groups --group-ids sg-xxxxx

# Testar porta
telnet <seu-rds-endpoint> 5432

# Ver logs
aws logs tail /aws/rds/instance/valinor-db --follow
```

### Frontend não conecta à API

```bash
# Verificar CORS headers
curl -H "Origin: https://seu-dominio.com" http://api.seu-dominio.com/api/boards

# Ver nginx logs
docker logs valinor-nginx
```

### Certificado SSL vencido

```bash
# Renovar com ACM
aws acm request-certificate \
  --domain-name seu-dominio.com \
  --validation-method DNS
```

---

## 📚 Recursos Úteis

- [AWS Elastic Beanstalk Docs](https://docs.aws.amazon.com/elasticbeanstalk/)
- [AWS ECS Docs](https://docs.aws.amazon.com/ecs/)
- [AWS RDS Docs](https://docs.aws.amazon.com/rds/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [NestJS Deployment](https://docs.nestjs.com/deployment)

---

**Próximos passos:**
1. Escolher opção de deploy (EB, ECS, AppRunner)
2. Criar RDS PostgreSQL
3. Fazer upload das variáveis de ambiente
4. Fazer primeiro deploy
5. Configurar CI/CD
6. Configurar CloudFront/CDN
7. Setup monitoramento

