import { RoleType } from '../../types';

describe('Admin RBAC E2E', () => {
    beforeEach(() => {
        cy.clearLocalStorage();
    });

    it('should allow Admin to access Admin Layer', () => {
        // Setup Admin Session in Sim Mode
        cy.visit('/#/login');
        cy.get('input[type="email"]').type('admin@voxflow.ai');
        cy.get('input[type="password"]').type('admin123');
        cy.contains('Establish Connection').click();

        // Verify Admin link is visible
        cy.contains('Admin Layer').should('be.visible').click();
        cy.url().should('include', '/admin/dashboard');
        cy.contains('Root Authority').should('be.visible');
    });

    it('should redirect non-admin away from Admin Layer', () => {
        // Manually inject an Agent session into LocalStorage to bypass hardcoded sim-Admin role in signIn
        cy.visit('/#/login'); // Initialize window
        cy.window().then((win) => {
            win.localStorage.setItem('voxassist_sim_session', JSON.stringify({
                user: {
                    id: 'sim-agent',
                    email: 'agent@test.com',
                    user_metadata: { role: 'Agent', full_name: 'Test Agent' }
                },
                session: { access_token: 'sim-token' }
            }));
        });

        // Attempt to visit admin dashboard directly
        cy.visit('/#/admin/dashboard');

        // Should be redirected back to app dashboard
        cy.url().should('include', '/app/dashboard');
        cy.contains('Admin Layer').should('not.exist');
    });
});
