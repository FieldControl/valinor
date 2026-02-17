# 🔒 Política de Segurança

Levamos a segurança do projeto Kanban muito a sério. Este documento descreve como reportar vulnerabilidades de forma responsável.

---

## 📋 Versões Suportadas

| Versão | Status | Suporte de Segurança até |
|--------|--------|--------------------------|
| 1.0.x | ✅ Ativo | 2025-01-20 |
| 0.9.x | ⚠️ Maintenance | 2024-07-20 |
| < 0.9 | ❌ EOL | - |

---

## 🐛 Reportando Vulnerabilidades

**NÃO** abra issues públicas para vulnerabilidades de segurança!

### Passo 1: Identificar a Vulnerabilidade

Você descobriu uma vulnerabilidade? Ótimo! Aqui está o que fazer:

1. **Não publique a vulnerabilidade publicamente**
2. **Não compartilhe em redes sociais**
3. **Não mencione em issues/PRs**

### Passo 2: Reportar Responsavelmente

Envie um email para:

```
📧 joaopedrosalles@gmail.com
Assunto: [SECURITY] Vulnerabilidade Encontrada
```

### Passo 3: Incluir Informações

Sua notificação deve incluir:

```markdown
## Descrição

[Descrição clara e concisa da vulnerabilidade]

## Tipo de Vulnerabilidade

- [ ] Injeção SQL
- [ ] XSS (Cross-Site Scripting)
- [ ] CSRF
- [ ] RCE (Remote Code Execution)
- [ ] Authentication Bypass
- [ ] Privilege Escalation
- [ ] Information Disclosure
- [ ] Outro: [especificar]

## CWE/CVE Associated

[Se conhecer: CWE-123 ou CVE-YYYY-XXXXX]

## CVSS Score

[Se possível: CVSS v3.1]

## Localização

- **Arquivo**: [caminho do arquivo afetado]
- **Linha(s)**: [linha específica ou range]
- **Versão(ões) afetada(s)**: [1.0.0, 0.9.0, etc]

## Passos para Reproduzir

1. [Primeiro passo]
2. [Segundo passo]
3. [...]

## Prova de Conceito (PoC)

```javascript
// Código de exemplo que demonstra a vulnerabilidade
// ...
```

## Impacto

[Descrever o impacto potencial]

- [ ] Crítico (Execução de código remoto, etc)
- [ ] Alto (Acesso não autorizado, etc)
- [ ] Médio (Perda de dados, etc)
- [ ] Baixo (Informações sensíveis expostas, etc)

## Sugestão de Fix (Opcional)

[Se tiver idéia de como corrigir]

## Cronograma

- **Data do report**: [data de hoje]
- **Deadline desejado para patch**: [data]
```

### Passo 4: Aguardar Resposta

Você receberá uma resposta em até **48 horas** confirmando:

- ✅ Recebimento do report
- ✅ Avaliação da severidade
- ✅ Timeline para patch
- ✅ Crédito no patch (opcional)

---

## 🔐 Boas Práticas de Segurança

### No Backend

#### 1. Validação de Entrada

```typescript
// ✅ BOM
import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateBoardDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(100)
  title: string;
}

// ❌ RUIM
@Post()
create(@Body() data: any) {
  // Sem validação!
  this.service.create(data);
}
```

#### 2. SQL Injection (TypeORM)

```typescript
// ✅ BOM - TypeORM protege contra SQL injection
const board = await this.repository.findOne({
  where: { id },
});

// ❌ RUIM - Query raw sem parametrização
const board = await this.repository.query(
  `SELECT * FROM boards WHERE id = '${id}'`
);
```

#### 3. Autenticação e Autorização

```typescript
// ✅ BOM - Guards para proteger rotas
@UseGuards(JwtAuthGuard)
@Patch(':id')
update(@Param('id') id: string) {
  // Verificar se usuário é dono do board
  if (!this.isOwner(user, id)) {
    throw new ForbiddenException();
  }
}
```

#### 4. Rate Limiting

```typescript
// ✅ BOM - Limitar requisições
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      { ttl: 60, limit: 10 }, // 10 requests por minuto
    ]),
  ],
})
export class AppModule {}
```

#### 5. Variáveis de Ambiente

```typescript
// ✅ BOM - Usar .env
const dbPassword = process.env.DB_PASSWORD;

// ❌ RUIM - Hardcoded
const dbPassword = 'minha-senha-super-secreta';
```

### No Frontend

#### 1. XSS Protection

```typescript
// ✅ BOM - Angular sanitiza por padrão
<div>{{ userInput }}</div>

// ❌ RUIM - Bypass de sanitização
<div [innerHTML]="userInput"></div>

// ✅ BOM - Se precisar de HTML
<div [innerHTML]="sanitizer.sanitize(SecurityContext.HTML, userInput)"></div>
```

#### 2. CSRF Protection

```typescript
// ✅ BOM - Angular inclui CSRF token automaticamente
this.http.post('/api/boards', data); // Token incluído

// Backend verifica token
import { CsrfGuard } from '@nestjs/csrf';

@UseGuards(CsrfGuard)
@Post()
create(@Body() dto: CreateBoardDto) {
  // ...
}
```

#### 3. Secrets Management

```typescript
// ✅ BOM - Secrets no .env
const apiUrl = environment.apiUrl;

// ❌ RUIM - API key hardcoded no código
const apiKey = 'sk_live_123456789';
```

#### 4. Content Security Policy

```typescript
// ✅ BOM - Meta tag no HTML
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; script-src 'self'">
```

### Geral

#### 1. Dependencies Atualizadas

```bash
# ✅ BOM - Manter dependências atualizadas
npm audit
npm audit fix
npm update

# Verificar regularmente
npm outdated
```

#### 2. Logging Seguro

```typescript
// ✅ BOM - Não log de dados sensíveis
logger.info(`Board ${boardId} criado`);

// ❌ RUIM
logger.info(`Password: ${password}, User: ${email}`);
```

#### 3. Error Handling

```typescript
// ✅ BOM - Mensagens genéricas
throw new InternalServerErrorException('Erro interno do servidor');

// ❌ RUIM - Stack trace exposto
throw new InternalServerErrorException(error.stack);
```

---

## 🛡️ Checklist de Segurança

### Antes de Deploy

- [ ] Dependências auditadas (`npm audit`)
- [ ] Variáveis de ambiente configuradas
- [ ] Secrets não commitadas
- [ ] HTTPS habilitado
- [ ] CORS configurado corretamente
- [ ] Rate limiting implementado
- [ ] Validação de entrada em todos endpoints
- [ ] Autenticação/Autorização funcionando
- [ ] Logging implementado
- [ ] Error handling sem exposição de stack trace
- [ ] Database backups configurados
- [ ] Monitoramento ativo

### Revisão Regular

- [ ] Executar `npm audit` mensalmente
- [ ] Revisar dependências desatualizadas
- [ ] Atualizar dependências críticas
- [ ] Testar segurança manualmente
- [ ] Revisar logs em busca de anomalias

---

## 🔑 Secrets Management

### Variáveis de Ambiente

```bash
# backend/.env
DB_HOST=localhost
DB_PORT=5432
DB_PASSWORD=sua-senha-segura
JWT_SECRET=sua-chave-secreta
API_KEY=sua-api-key

# frontend/.env
VITE_API_URL=http://localhost:3000
```

### .gitignore

```gitignore
# Ambiente
.env
.env.local
.env.*.local

# Logs
logs/
*.log

# Node modules
node_modules/
dist/
build/

# IDE
.vscode/
.idea/
*.swp
```

---

## 🚨 Incident Response

Se uma vulnerabilidade for confirmada:

### Timeline

1. **Confirmação** (até 48h)
   - Equipe confirma vulnerabilidade
   - Avalia severidade (CVSS)

2. **Patch** (até 7 dias)
   - Desenvolve fix
   - Testa solução
   - Prepara release

3. **Release** 
   - Publica patch version
   - Notifica usuários
   - Divulga advisory

4. **Disclosure**
   - Crédito para reporter (se desejado)
   - Análise da vulnerabilidade
   - Recomendações

---

## 📚 Recursos de Segurança

### OWASP

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [OWASP API Security](https://owasp.org/www-project-api-security//)
- [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/)

### NestJS Security

- [NestJS Security Documentation](https://docs.nestjs.com/security/authentication)
- [NestJS CORS](https://docs.nestjs.com/security/cors)
- [NestJS Helmet](https://docs.nestjs.com/security/helmet)

### Angular Security

- [Angular Security Guide](https://angular.io/guide/security)
- [Angular Sanitization](https://angular.io/guide/security#sanitization-and-security-contexts)
- [Angular CSRF Protection](https://angular.io/guide/http#security-xsrf-protection)

### TypeScript/Node.js

- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/nodejs-web-security/)
- [npm Security Advisories](https://www.npmjs.com/advisories)

---

## 🤝 Crédito

Reportadores de vulnerabilidades responsáveis podem:

- ✅ Ser creditados no patch (nome ou anônimo)
- ✅ Receber menção em security advisory
- ✅ Feedback sobre o fix implementado

---

## ❓ Perguntas?

Para dúvidas sobre segurança, abra uma discussion:

Vá para **GitHub Discussions** → **New Discussion** → **Security**

---

**Última atualização**: 2024-01-20  
**Versão**: 1.0
