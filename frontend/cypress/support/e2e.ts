// Cypress support file
import './commands';

beforeEach(() => {
  // Limpar localStorage antes de cada teste
  cy.clearLocalStorage();
  // Limpar cookies
  cy.clearCookies();
});

// Aumentar timeout para requisições de rede lentas
Cypress.Commands.overwrite('visit', (originalFn, url, options) => {
  return originalFn(url, { ...options, timeout: 30000 });
});
