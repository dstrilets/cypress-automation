const garagePage = require('../pages/garagePage');
const fuelExpensesPage = require('../pages/fuelExpensesPage');

describe('Fuel expenses tests', () => {
    let createdCarId = null;

    beforeEach(() => {
        createdCarId = null;

        cy.env([
            'username',
            'password',
            'qautoEmail',
            'qautoPassword',
            'qauto2Email',
            'qauto2Password'
        ]).then((env) => {
            const isQauto2 = Cypress.config('baseUrl').includes('qauto2.');

            const email = isQauto2
                ? env.qauto2Email
                : env.qautoEmail;

            const password = isQauto2
                ? env.qauto2Password
                : env.qautoPassword;

            cy.visit('/', {
                auth: {
                    username: env.username,
                    password: env.password
                }
            });

            cy.contains('button', 'Sign In').click();

            cy.get('#signinEmail')
                .type(email);

            cy.get('#signinPassword')
                .type(password, { log: false });

            cy.contains('button', 'Login').click();

            cy.url()
                .should('include', '/panel/garage');
        });
    });

    afterEach(() => {
        if (createdCarId !== null) {
            cy.request({
                method: 'DELETE',
                url: `/api/cars/${createdCarId}`
            }).then((response) => {
                expect(response.status).to.eq(200);
            });
        }
    });

    it('should add fuel expense to a car', () => {
        cy.intercept('POST', '**/api/cars', (req) => {
            req.continue((res) => {
                if (res.statusCode === 201 && res.body?.data?.id) {
                    createdCarId = res.body.data.id;
                }
            });
        }).as('createCar');

        garagePage.openAddCarModal();
        garagePage.addCar('Audi', 'TT', 10000);

        cy.wait('@createCar').then(({ response }) => {
            expect(response.statusCode).to.eq(201);
            expect(response.body.data).to.have.property('id');

            createdCarId = response.body.data.id;
        });

        garagePage.verifyCarExists('Audi', 'TT');

        cy.intercept('POST', '**/api/expenses').as('createExpense');

        fuelExpensesPage.openAddExpenseModal();
        fuelExpensesPage.addExpense(10100, 30, 60);

        cy.wait('@createExpense').then(({ response }) => {
            expect(response.statusCode).to.eq(200);
            expect(response.body.data).to.have.property('id');
            expect(response.body.data.carId).to.eq(createdCarId);
        });

        cy.get('a[href="/panel/expenses"]:visible')
            .first()
            .click();

        cy.url()
            .should('include', '/panel/expenses');

        cy.contains('10100').should('be.visible');
        cy.contains('30L').should('be.visible');

        // Known QAuto2 issue:
        // Total cost is displayed as "60 USD"
        // instead of "60.00 USD".
        cy.contains('60.00').should('be.visible');
    });
});