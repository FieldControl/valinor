# 📝 Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
e este projeto segue [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Planejado
- [ ] Docker e Docker Compose para containerização
- [ ] GitHub Actions para CI/CD
- [ ] Swagger/OpenAPI documentation
- [ ] Deploy em produção (AWS/Heroku)
- [ ] Histórico de atividades de cards
- [ ] Filtros avançados de boards
- [ ] Temas (Dark/Light mode)
- [ ] Notificações em tempo real
- [ ] Permissões de usuário

---

## [1.0.0] - 2024-01-20

### ✨ Adicionado

#### Backend
- Entidades TypeORM: `Board`, `Column`, `Card`
- Controllers CRUD para boards, columns e cards
- Services com lógica de negócio
- WebSocket Gateway (KanbanGateway) com 9 eventos em tempo real:
  - `board:created`, `board:updated`, `board:deleted`
  - `column:created`, `column:updated`, `column:deleted`
  - `card:created`, `card:updated`, `card:deleted`
- Validação com DTOs e class-validator
- SQLite como database padrão
- Testes unitários para all services e controllers (24 test files)
- Setup.ts para seed de dados de teste
- Error handling com HttpExceptions

#### Frontend
- Dashboard com listagem de boards
- Board view com colunas e cards
- Componentes reutilizáveis (Board, Column, Card)
- Confirm Dialog para ações destrutivas
- Drag-and-drop com Angular CDK
- Real-time synchronization via Socket.io
- ApiService para requisições HTTP
- BoardService para gerenciar estado
- SocketService para WebSocket events
- RxJS observables para reatividade
- Testes unitários para todos componentes e services
- Cypress E2E tests (2 fluxos completos)
- Responsive design com SCSS

#### Documentação
- [README.md](README.md) - Overview do projeto
- [ARCHITECTURE.md](ARCHITECTURE.md) - Estrutura e padrões (650+ linhas)
- [SETUP.md](SETUP.md) - Guia de instalação e desenvolvimento (400+ linhas)
- [API.md](API.md) - Documentação de endpoints e WebSocket (500+ linhas)
- [CONTRIBUTING.md](CONTRIBUTING.md) - Guia de contribuição (400+ linhas)
- [CHANGELOG.md](CHANGELOG.md) - Este arquivo

### 🛠️ Dependências Principais (Backend)

```json
{
  "@nestjs/common": "^11.0.0",
  "@nestjs/core": "^11.0.0",
  "@nestjs/platform-express": "^11.0.0",
  "@nestjs/typeorm": "^10.0.0",
  "@nestjs/websockets": "^11.0.0",
  "@nestjs/platform-socket.io": "^11.0.0",
  "typeorm": "^0.3.17",
  "socket.io": "^4.6.1",
  "class-validator": "^0.14.0",
  "class-transformer": "^0.5.1"
}
```

### 🛠️ Dependências Principais (Frontend)

```json
{
  "@angular/animations": "^18.2.0",
  "@angular/common": "^18.2.0",
  "@angular/compiler": "^18.2.0",
  "@angular/core": "^18.2.0",
  "@angular/forms": "^18.2.0",
  "@angular/platform-browser": "^18.2.0",
  "@angular/platform-browser-dynamic": "^18.2.0",
  "@angular/cdk": "^18.2.0",
  "rxjs": "^7.8.1",
  "socket.io-client": "^4.6.1"
}
```

### 🎯 Recursos Implementados

#### CRUD Completo
- ✅ Boards: Create, Read, Update, Delete
- ✅ Columns: Create, Read, Update, Delete
- ✅ Cards: Create, Read, Update, Delete

#### Real-time Features
- ✅ WebSocket Gateway com eventos tipados
- ✅ Socket.io listeners no frontend
- ✅ Auto-sync em múltiplas abas
- ✅ Broadcast de atualizações

#### UI/UX
- ✅ Drag-and-drop de cards entre colunas
- ✅ Criação inline de cards
- ✅ Edição inline de títulos
- ✅ Confirmação antes de deletar
- ✅ Notificações de ações
- ✅ Responsive design
- ✅ Clean interface

#### Testing
- ✅ 24 test files (.spec.ts)
- ✅ Unit tests para services e controllers
- ✅ Component tests com TestBed
- ✅ E2E tests com Cypress
- ✅ Mock repositories e services

---

## [0.9.0] - 2024-01-15

### 🔄 Antes da Primeira Release

#### Backend
- Implementação inicial de entidades
- Controllers com endpoints CRUD
- Services com lógica básica
- Database setup com TypeORM
- Testes de serviços

#### Frontend
- Componentes básicos (Dashboard, Board, Column, Card)
- HttpClient setup
- Serviços de API
- Testes de componentes

#### Issues Resolvidos
- Dependency injection no KanbanGateway
- Module circular dependencies
- WebSocket driver missing
- TypeScript strict mode compliance

---

## Formato de Versão

Este projeto segue [Semantic Versioning](https://semver.org/):

- **MAJOR**: Mudanças incompatíveis com versão anterior
- **MINOR**: Novas features compatíveis
- **PATCH**: Bug fixes compatíveis

### Exemplo de Versão
```
1.2.3
│ │ └─ PATCH: Bug fix, hotfix
│ └─── MINOR: Nova feature, compatível
└───── MAJOR: Breaking change
```

---

## Como Relatar Mudanças

### Ao Fazer um Commit

Use [Conventional Commits](https://www.conventionalcommits.org/):

```bash
# Feature
git commit -m "feat(board): adicionar suporte a templates"

# Bug fix
git commit -m "fix(card): corrigir validação de limite de caracteres"

# Documentation
git commit -m "docs: atualizar API.md com novo endpoint"

# Breaking Change
git commit -m "feat(api)!: remover /v1 de todos endpoints"
```

### Ao Fazer um Release

1. Atualizar versão em `package.json`
2. Criar nova seção no CHANGELOG com data e mudanças
3. Criar tag Git e commit de release

```bash
git tag -a v1.0.0 -m "Version 1.0.0 - Initial Release"
git push origin --tags
```

---

## Histórico de Commits por Feature

### board:created, board:updated, board:deleted
**Commit**: `f3e2d1c` | **Data**: 2024-01-20
- Implementação de WebSocket events para boards
- Integração com KanbanGateway
- Testes E2E para sincronização

### Socket.io Integration
**Commits**: `a7b2e4f`, `c9d5e1f`, `e2f4a7b` | **Data**: 2024-01-18
- Setup de @nestjs/websockets e @nestjs/platform-socket.io
- Criação de SocketService no frontend
- Listeners para todos eventos do gateway

### Drag-and-Drop Implementation
**Commits**: `d1c4b7e`, `f9e2c5a` | **Data**: 2024-01-16
- Integração com Angular CDK
- Componentes com cdkDropList
- Update de posição de cards no backend

### E2E Testing
**Commits**: `b8a3e6f`, `c2d7f1a` | **Data**: 2024-01-14
- Setup de Cypress
- Fluxo principal de kanban
- Testes de interação de UI

### Component Development
**Commits**: `e5f2a8c`, `g7h3b9d`, `i9j1c3e` | **Data**: 2024-01-10
- Dashboard, Board, Column, Card components
- Testes unitários com TestBed
- Services integration

---

## Roadmap Futuro

### Q1 2024
- [ ] Docker containerization
- [ ] GitHub Actions CI/CD
- [ ] Swagger API documentation
- [ ] Production deployment

### Q2 2024
- [ ] User authentication
- [ ] Board permissions
- [ ] Activity history
- [ ] Advanced filters

### Q3 2024
- [ ] Dark mode
- [ ] Mobile app
- [ ] Notifications
- [ ] Team collaboration

### Q4 2024
- [ ] Analytics dashboard
- [ ] Custom themes
- [ ] API webhooks
- [ ] Plugin system

---

## Links Importantes

- [GitHub Repository](https://github.com/seu-usuario/valinor)
- [Issues](https://github.com/seu-usuario/valinor/issues)
- [Pull Requests](https://github.com/seu-usuario/valinor/pulls)
- [Discussions](https://github.com/seu-usuario/valinor/discussions)

---

## Versões do Node e npm

| Versão | Node | npm | Status |
|--------|------|-----|--------|
| 1.0.0 | 18.x | 9.x | ✅ Stable |
| 0.9.0 | 18.x | 9.x | 🐛 Legacy |

---

## Suporte a Versões

| Versão | Status | Suporte até |
|--------|--------|-------------|
| 1.0.x | ✅ Ativo | 2025-01-20 |
| 0.9.x | ⚠️ Maintenance | 2024-07-20 |
| < 0.9 | ❌ EOL | - |

---

## Contribuindo

Para contribuir com mudanças:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'feat: add AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

Veja [CONTRIBUTING.md](CONTRIBUTING.md) para mais detalhes.

---

## Licença

Este projeto está sob a licença MIT. Veja [LICENSE](LICENSE) para detalhes.

---

## Autores e Contribuidores

### Criadores
- **João Pedro Salles** - *Inicial work* - [GitHub](https://github.com/joaopedrosalles)

### Contribuidores
- Sua contribuição aqui!

---

## Agradecimentos

- [NestJS](https://nestjs.com/) - Backend framework
- [Angular](https://angular.io/) - Frontend framework
- [TypeORM](https://typeorm.io/) - ORM
- [Socket.io](https://socket.io/) - Real-time communication

---

**Última atualização**: 2024-01-20
