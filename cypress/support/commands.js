/// <reference types="cypress" />

// Compatibility with Cypress 15
if (Number(Cypress.version.split('.')[0]) < 16) {
    Cypress.Commands.add('env', (keys) => {
        const values = {};

        keys.forEach((key) => {
            values[key] = Cypress.env(key);
        });

        return cy.wrap(values, { log: false });
    });
}

Cypress.Commands.add('login', (email, password) => {
    cy.contains('button', 'Sign In').click();

    cy.get('#signinEmail')
        .should('be.visible')
        .type(email);

    cy.get('#signinPassword')
        .should('be.visible')
        .type(password, { sensitive: true });

    cy.contains('button', 'Login').click();

    cy.contains('Garage', { timeout: 10000 })
        .should('be.visible');
});

Cypress.Commands.overwrite('type', (originalFn, element, text, options = {}) => {
    if (options.sensitive) {
        options.log = false;

        Cypress.log({
            $el: element,
            name: 'type',
            message: '*'.repeat(String(text).length)
        });
    }

    return originalFn(element, text, options);
});

Cypress.Commands.add('createExpense', (expenseData) => {
    return cy.request({
        method: 'POST',
        url: '/api/expenses',
        body: expenseData
    });
});