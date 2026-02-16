// Custom commands for Cypress

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Criar um board via API
       * @example cy.createBoard('Meu Board')
       */
      createBoard(title: string): Chainable<any>;
      
      /**
       * Adicionar uma coluna a um board via API
       * @example cy.addColumn(boardId, 'TODO')
       */
      addColumn(boardId: string, title: string): Chainable<any>;
      
      /**
       * Adicionar um card a uma coluna via API
       * @example cy.addCard(columnId, 'Implementar login')
       */
      addCard(columnId: string, title: string): Chainable<any>;
      
      /**
       * Limpar todos os boards via API
       */
      clearAllBoards(): Chainable<void>;
    }
  }
}

const API_URL = Cypress.env('API_URL');

Cypress.Commands.add('createBoard', (title: string) => {
  return cy.request('POST', `${API_URL}/boards`, { title }).then((response) => {
    expect(response.status).to.equal(201);
    return response.body;
  });
});

Cypress.Commands.add('addColumn', (boardId: string, title: string) => {
  return cy
    .request('POST', `${API_URL}/boards/${boardId}/columns`, { title })
    .then((response) => {
      expect(response.status).to.equal(201);
      return response.body;
    });
});

Cypress.Commands.add('addCard', (columnId: string, title: string) => {
  return cy
    .request('POST', `${API_URL}/columns/${columnId}/cards`, { title })
    .then((response) => {
      expect(response.status).to.equal(201);
      return response.body;
    });
});

Cypress.Commands.add('clearAllBoards', () => {
  // Obter todos os boards e deletar
  cy.request('GET', `${API_URL}/boards`).then((response) => {
    if (response.body && Array.isArray(response.body)) {
      response.body.forEach((board: any) => {
        cy.request('DELETE', `${API_URL}/boards/${board.id}`);
      });
    }
  });
});
