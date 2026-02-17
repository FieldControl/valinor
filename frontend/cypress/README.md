# Testes E2E - Cypress

## Instalação

Os testes E2E do projeto Valinor Kanban utilizam **Cypress** para automação de testes end-to-end.

Cypress já foi instalado como dependência de desenvolvimento. Se precisar reinstalar:

```bash
npm install --save-dev cypress @cypress/webpack-dev-server
```

## Execução dos Testes

### Modo Interativo (Cypress UI)

```bash
npm run e2e:open
```

Isso abrirá a interface visual do Cypress onde você pode:
- Visualizar todos os testes disponíveis
- Executar testes individuais ou todos de uma vez
- Debugar com ferramentas do navegador
- Ver gravações e screenshots dos testes

### Modo Headless (CLI)

Para executar todos os testes em modo headless:

```bash
npm run e2e
# ou
npm run e2e:headless
```

### Modo Headed (com preview do navegador)

```bash
npm run e2e:headed
```

## Estrutura dos Testes

```
cypress/
├── e2e/
│   ├── kanban-main-flow.cy.ts       # Fluxo principal (criar board, colunas, cards)
│   └── kanban-ui-interactions.cy.ts # Interações da UI (criar, editar, deletar)
├── support/
│   ├── e2e.ts                       # Configuração principal do Cypress
│   └── commands.ts                  # Comandos customizados
├── tsconfig.json                    # TypeScript config para testes
└── README.md                        # Esta documentação
```

## Testes Disponíveis

### kanban-main-flow.cy.ts
- ✅ Carregar página corretamente
- ✅ Criar um novo board
- ✅ Adicionar colunas ao board
- ✅ Adicionar cards ao board
- ✅ Mover card entre colunas (drag and drop)
- ✅ Fluxo completo: criar board, colunas e cards
- ✅ Listar múltiplos boards

### kanban-ui-interactions.cy.ts
- ✅ Criar board via UI
- ✅ Adicionar coluna via UI
- ✅ Adicionar card via UI
- ✅ Deletar board
- ✅ Deletar card
- ✅ Deletar coluna
- ✅ Editar título de board
- ✅ Editar título de card

## Pré-requisitos

Para que os testes funcionem corretamente:

1. **Backend rodando**: Execute `npm start` na pasta `backend/`
2. **Frontend rodando**: Execute `npm start` na pasta `frontend/`

Os testes usarão:
- URL do frontend: `http://localhost:4200`
- URL da API: `http://localhost:3000`

## Configuração

A configuração dos testes está em `cypress.config.ts`:

```typescript
{
  baseUrl: 'http://localhost:4200',     // URL base do frontend
  API_URL: 'http://localhost:3000',     // URL da API backend
  viewportWidth: 1280,                   // Largura da viewport
  viewportHeight: 720,                   // Altura da viewport
  defaultCommandTimeout: 10000,          // Timeout padrão (ms)
}
```

## Comandos Customizados

Os testes usam comandos customizados definidos em `cypress/support/commands.ts`:

```typescript
// Criar um board via API
cy.createBoard('Meu Board')

// Adicionar uma coluna
cy.addColumn(boardId, 'TODO')

// Adicionar um card
cy.addCard(columnId, 'Implementar login')

// Limpar todos os boards
cy.clearAllBoards()
```

## Boas Práticas

1. **Use `cy.visit('/')` ou `cy.visit('')`** para voltar à página inicial
2. **Use `{ timeout: 5000 }`** para aguardar elementos que levam tempo para carregar
3. **Use `cy.clearAllBoards()`** antes de cada teste para limpar estado anterior
4. **Use `data-testid`** nos elementos HTML para seletores mais robustos
5. **Execute testes em modo headless** antes de fazer commit

## Troubleshooting

### Testes falhando com timeout

Se os testes estão dando timeout, verifique:
1. Backend está rodando em `http://localhost:3000`?
2. Frontend está rodando em `http://localhost:4200`?
3. Os timeouts em `cypress.config.ts` são suficientes?

### Dados não são limpos entre testes

Cada teste chama `cy.clearAllBoards()` automaticamente no `beforeEach`. Se ainda houver dados:
1. Verifique se a API está respondendo corretamente
2. Limpe manualmente: `DELETE http://localhost:3000/boards` para cada board

### Problemas com drag-and-drop

Cypress tem limitações com drag-and-drop nativo. Se os testes de drag-and-drop falharem:
1. Verifique que o componente usa eventos HTML5 drag-and-drop padrão
2. Considere usar bibliotecas como `@cypress/drag-drop` se necessário

## Integração com CI/CD

Para integrar com pipeline CI/CD, adicione ao seu workflow:

```bash
# Instalar dependências
npm ci

# Build (opcional)
npm run build

# Executar testes E2E em headless
npm run e2e:headless
```

## Próximos Passos

- [ ] Adicionar testes de performance
- [ ] Configurar relatórios HTML de testes
- [ ] Integrar com CI/CD (GitHub Actions, GitLab CI)
- [ ] Adicionar testes de responsividade (viewport)
- [ ] Coverage reports dos testes
