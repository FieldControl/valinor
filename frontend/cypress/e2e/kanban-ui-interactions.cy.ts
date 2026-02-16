describe('Kanban Board - Interações da UI', () => {
  beforeEach(() => {
    cy.clearAllBoards();
    cy.visit('/');
  });

  it('Deve permitir criar um novo board via UI', () => {
    // Procurar pelo botão de criar novo board
    cy.get('[data-testid="btn-create-board"]', { timeout: 5000 })
      .should('be.visible')
      .click();

    // Preencher o formulário
    cy.get('[data-testid="input-board-title"]')
      .should('be.visible')
      .type('Meu Novo Board');

    // Clicar em salvar
    cy.get('[data-testid="btn-save-board"]').click();

    // Verificar que o board foi criado
    cy.contains('Meu Novo Board').should('be.visible');
  });

  it('Deve permitir adicionar uma coluna via UI', () => {
    // Criar um board
    cy.createBoard('Board com Colunas').then((board) => {
      cy.visit('/');
      cy.contains('Board com Colunas').click();

      // Procurar pelo botão de adicionar coluna
      cy.get('[data-testid="btn-add-column"]', { timeout: 5000 })
        .should('be.visible')
        .click();

      // Preencher o nome da coluna
      cy.get('[data-testid="input-column-title"]')
        .should('be.visible')
        .type('Revisão');

      // Clicar em salvar
      cy.get('[data-testid="btn-save-column"]').click();

      // Verificar que a coluna foi criada
      cy.contains('Revisão').should('be.visible');
    });
  });

  it('Deve permitir adicionar um card via UI', () => {
    // Criar um board com uma coluna
    cy.createBoard('Board com Cards').then((board) => {
      cy.addColumn(board.id, 'TODO').then((column) => {
        cy.visit('/');
        cy.contains('Board com Cards').click();

        // Procurar pelo botão de adicionar card na coluna TODO
        cy.get('[data-testid="btn-add-card-' + column.id + '"]', { timeout: 5000 })
          .should('be.visible')
          .click();

        // Preencher o título do card
        cy.get('[data-testid="input-card-title"]')
          .should('be.visible')
          .type('Primeira Tarefa');

        // Clicar em salvar
        cy.get('[data-testid="btn-save-card"]').click();

        // Verificar que o card foi criado
        cy.contains('Primeira Tarefa').should('be.visible');
      });
    });
  });

  it('Deve deletar um board com confirmação', () => {
    // Criar um board
    cy.createBoard('Board para Deletar').then(() => {
      cy.visit('/');

      // Verificar que o board existe
      cy.contains('Board para Deletar').should('be.visible');

      // Procurar pelo botão de delete (ícone lixeira ou menu)
      cy.get('[data-testid="btn-delete-board"]', { timeout: 5000 }).first().click();

      // Confirmar a deleção se houver modal
      cy.get('[data-testid="btn-confirm-delete"]', { timeout: 5000 }).should('be.visible').click();

      // Verificar que o board foi deletado
      cy.contains('Board para Deletar').should('not.exist');
    });
  });

  it('Deve deletar um card', () => {
    // Criar um board com coluna e card
    cy.createBoard('Board com Card para Deletar').then((board) => {
      cy.addColumn(board.id, 'TODO').then((column) => {
        cy.addCard(column.id, 'Card Temporário').then((card) => {
          cy.visit('/');
          cy.contains('Board com Card para Deletar').click();

          // Verificar que o card existe
          cy.contains('Card Temporário').should('be.visible');

          // Procurar pelo botão de delete do card
          cy.get('[data-testid="btn-delete-card-' + card.id + '"]', { timeout: 5000 })
            .should('be.visible')
            .click();

          // Confirmar deleção se houver modal
          cy.get('[data-testid="btn-confirm-delete"]', { timeout: 5000 })
            .should('be.visible')
            .click();

          // Verificar que o card foi deletado
          cy.contains('Card Temporário').should('not.exist');
        });
      });
    });
  });

  it('Deve deletar uma coluna', () => {
    // Criar um board com coluna
    cy.createBoard('Board com Coluna para Deletar').then((board) => {
      cy.addColumn(board.id, 'Coluna Temporária').then((column) => {
        cy.visit('/');
        cy.contains('Board com Coluna para Deletar').click();

        // Verificar que a coluna existe
        cy.contains('Coluna Temporária').should('be.visible');

        // Procurar pelo botão de delete da coluna
        cy.get('[data-testid="btn-delete-column-' + column.id + '"]', { timeout: 5000 })
          .should('be.visible')
          .click();

        // Confirmar deleção se houver modal
        cy.get('[data-testid="btn-confirm-delete"]', { timeout: 5000 })
          .should('be.visible')
          .click();

        // Verificar que a coluna foi deletada
        cy.contains('Coluna Temporária').should('not.exist');
      });
    });
  });

  it('Deve editar o título de um board', () => {
    // Criar um board
    cy.createBoard('Board Original').then((board) => {
      cy.visit('/');

      // Procurar pelo botão de editar
      cy.get('[data-testid="btn-edit-board"]', { timeout: 5000 }).first().click();

      // Limpar e atualizar o título
      cy.get('[data-testid="input-board-title"]')
        .clear()
        .type('Board Renomeado');

      // Clicar em salvar
      cy.get('[data-testid="btn-save-board"]').click();

      // Verificar que o título foi atualizado
      cy.contains('Board Renomeado').should('be.visible');
      cy.contains('Board Original').should('not.exist');
    });
  });

  it('Deve editar o título de um card', () => {
    // Criar um board com coluna e card
    cy.createBoard('Board para Editar Card').then((board) => {
      cy.addColumn(board.id, 'TODO').then((column) => {
        cy.addCard(column.id, 'Card Original').then((card) => {
          cy.visit('/');
          cy.contains('Board para Editar Card').click();

          // Procurar pelo card e clicar em editar
          cy.get('[data-testid="btn-edit-card-' + card.id + '"]', { timeout: 5000 })
            .should('be.visible')
            .click();

          // Atualizar o título
          cy.get('[data-testid="input-card-title"]')
            .clear()
            .type('Card Editado');

          // Clicar em salvar
          cy.get('[data-testid="btn-save-card"]').click();

          // Verificar que o título foi atualizado
          cy.contains('Card Editado').should('be.visible');
          cy.contains('Card Original').should('not.exist');
        });
      });
    });
  });
});
