describe('Kanban Board - Fluxo Principal', () => {
  beforeEach(() => {
    // Limpar todos os boards antes de cada teste
    cy.clearAllBoards();
    // Visitar a página inicial
    cy.visit('/');
  });

  it('Deve carregar a página de forma correta', () => {
    // Verificar que a página está carregada
    cy.get('app-root').should('exist');
    // Aguardar um pouco para o Angular carregar
    cy.contains('Kanban', { timeout: 5000 }).should('exist');
  });

  it('Deve criar um novo board com sucesso', () => {
    // Criar um board via API
    cy.createBoard('Projeto Q1').then((board) => {
      expect(board).to.have.property('id');
      expect(board.title).to.equal('Projeto Q1');

      // Navegar para o board
      cy.visit('/');
      // Aguardar que o board apareça na lista
      cy.contains('Projeto Q1').should('be.visible');
      // Clicar no board
      cy.contains('Projeto Q1').click();

      // Verificar que entramos no board
      cy.url().should('include', board.id);
    });
  });

  it('Deve adicionar colunas ao board', () => {
    // Criar um board
    cy.createBoard('Projeto Agile').then((board) => {
      // Criar colunas
      cy.addColumn(board.id, 'TODO');
      cy.addColumn(board.id, 'In Progress');
      cy.addColumn(board.id, 'Done');

      // Navegar para o board
      cy.visit(`/`);
      cy.contains('Projeto Agile').click();

      // Verificar que as colunas estão visíveis
      cy.contains('TODO').should('be.visible');
      cy.contains('In Progress').should('be.visible');
      cy.contains('Done').should('be.visible');
    });
  });

  it('Deve adicionar cards ao board', () => {
    // Criar um board com colunas
    cy.createBoard('Desenvolvimento Frontend').then((board) => {
      cy.addColumn(board.id, 'TODO').then((column) => {
        const todoColumn = column;
        // Adicionar cards
        cy.addCard(todoColumn.id, 'Implementar layout');
        cy.addCard(todoColumn.id, 'Configurar API service');
        cy.addCard(todoColumn.id, 'Testes unitários');

        // Navegar para o board
        cy.visit('/');
        cy.contains('Desenvolvimento Frontend').click();

        // Verificar que os cards estão visíveis
        cy.contains('Implementar layout').should('be.visible');
        cy.contains('Configurar API service').should('be.visible');
        cy.contains('Testes unitários').should('be.visible');
      });
    });
  });

  it('Deve mover um card entre colunas (drag and drop)', () => {
    // Criar um board com 3 colunas
    cy.createBoard('Sprint Planning').then((board) => {
      cy.addColumn(board.id, 'TODO').then((todoColumn) => {
        cy.addColumn(board.id, 'In Progress').then((inProgressColumn) => {
          cy.addColumn(board.id, 'Done');

          // Adicionar um card na coluna TODO
          cy.addCard(todoColumn.id, 'Revisar PR #123').then((card) => {
            // Navegar para o board
            cy.visit('/');
            cy.contains('Sprint Planning').click();

            // Aguardar que o card apareça
            cy.contains('Revisar PR #123', { timeout: 5000 }).should('be.visible');

            // Fazer drag and drop do card para In Progress
            cy.get('[data-testid="card-' + card.id + '"]', { timeout: 5000 })
              .trigger('dragstart')
              .trigger('dragend');

            // Buscar o elemento da coluna In Progress e fazer o drop
            cy.contains('In Progress')
              .closest('[data-testid*="column"]')
              .trigger('dragover')
              .trigger('drop');

            // Verificar que o card está na coluna In Progress
            cy.get('[data-testid="column-' + inProgressColumn.id + '"]')
              .contains('Revisar PR #123')
              .should('be.visible');
          });
        });
      });
    });
  });

  it('Deve criar um fluxo completo: criar board, adicionar colunas e cards', () => {
    // Criar board
    cy.createBoard('Nova Inicialiva 2026').then((board) => {
      // Criar as 3 colunas padrão
      cy.addColumn(board.id, 'Backlog').then((backlogColumn) => {
        cy.addColumn(board.id, 'Implementação').then((devColumn) => {
          cy.addColumn(board.id, 'Teste').then((testColumn) => {
            cy.addColumn(board.id, 'Deploy');

            // Adicionar vários cards em diferentes colunas
            cy.addCard(backlogColumn.id, 'Especificação de requisitos');
            cy.addCard(backlogColumn.id, 'Design de UI');
            cy.addCard(devColumn.id, 'Implementação backend');
            cy.addCard(devColumn.id, 'Implementação frontend');
            cy.addCard(testColumn.id, 'Testes E2E');

            // Navegar para o board
            cy.visit('/');
            cy.contains('Nova Inicialiva 2026').should('be.visible');
            cy.contains('Nova Inicialiva 2026').click();

            // Verificar que tudo foi criado corretamente
            cy.contains('Backlog').should('be.visible');
            cy.contains('Implementação').should('be.visible');
            cy.contains('Teste').should('be.visible');
            cy.contains('Deploy').should('be.visible');

            cy.contains('Especificação de requisitos').should('be.visible');
            cy.contains('Design de UI').should('be.visible');
            cy.contains('Implementação backend').should('be.visible');
            cy.contains('Implementação frontend').should('be.visible');
            cy.contains('Testes E2E').should('be.visible');
          });
        });
      });
    });
  });

  it('Deve listar múltiplos boards', () => {
    // Criar 3 boards diferentes
    cy.createBoard('Projeto A');
    cy.createBoard('Projeto B');
    cy.createBoard('Projeto C');

    // Navegar para home
    cy.visit('/');

    // Verificar que todos os boards aparecem
    cy.contains('Projeto A').should('be.visible');
    cy.contains('Projeto B').should('be.visible');
    cy.contains('Projeto C').should('be.visible');
  });
});
