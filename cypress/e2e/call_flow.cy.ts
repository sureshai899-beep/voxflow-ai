describe('Call Flow E2E', () => {
    beforeEach(() => {
        cy.clearLocalStorage();
        cy.visit('/#/login');
    });

    it('should complete the core flow: Login -> Dashboard -> Monitor', () => {
        // 1. Login
        cy.get('input[type="email"]').type('architect@voxflow.ai');
        cy.get('input[type="password"]').type('password123'); // Any password works in sim mode
        cy.contains('Establish Connection').click();

        // 2. Verify Dashboard redirection
        cy.url().should('include', '/app/dashboard');
        cy.contains('Infrastructure Core').should('be.visible');

        // 3. Navigate to Neural Monitor (Live Calls)
        cy.get('#nav-monitor').click();
        cy.url().should('include', '/app/monitor');
        cy.contains('Active Links').should('be.visible');

        // 4. Interact with a live call
        cy.contains('Olivia Rhye').click();
        cy.contains('Session Target').should('be.visible');
        cy.contains('Olivia Rhye').should('be.visible');

        // 5. Verify Interception Console modes
        cy.contains('Monitor Mode').should('be.visible');
        cy.contains('Whisper Mode').should('be.visible');
        cy.contains('Takeover Mode').should('be.visible');
    });
});
