import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import WorkspaceSwitcher from '../WorkspaceSwitcher';

// Mock framer-motion
vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
    AnimatePresence: ({ children }: any) => children,
}));

// Mock thunks
const mockFetchLeads = vi.fn().mockImplementation(() => ({ type: 'leads/fetch' }));
const mockFetchTickets = vi.fn().mockImplementation(() => ({ type: 'tickets/fetch' }));
const mockFetchCalls = vi.fn().mockImplementation(() => ({ type: 'calls/fetch' }));

vi.mock('../../store/slices', async (importOriginal) => {
    const actual = await importOriginal<any>();
    return {
        ...actual,
        fetchLeads: () => mockFetchLeads(),
        fetchTickets: () => mockFetchTickets(),
        fetchCalls: () => mockFetchCalls(),
    };
});

const renderWithStore = (ui: React.ReactElement, { activeOrgId = 'org-1' } = {}) => {
    const store = configureStore({
        reducer: {
            auth: (state = { activeOrgId }, action) => {
                if (action.type === 'auth/switchOrganization') return { ...state, activeOrgId: action.payload };
                return state;
            },
            notifications: (state = [], action) => state,
        }
    });

    const dispatchSpy = vi.spyOn(store, 'dispatch');

    return {
        ...render(<Provider store={store}>{ui}</Provider>),
        store,
        dispatchSpy
    };
};

describe('WorkspaceSwitcher Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the active organization', () => {
        renderWithStore(<WorkspaceSwitcher />);
        expect(screen.getByText('Acme Global')).toBeInTheDocument();
        expect(screen.getByText('Admin')).toBeInTheDocument();
        expect(screen.getByText('AG')).toBeInTheDocument();
    });

    it('opens dropdown on click', () => {
        renderWithStore(<WorkspaceSwitcher />);
        const button = screen.getByRole('button');
        fireEvent.click(button);

        expect(screen.getByText('Switch Node')).toBeInTheDocument();
        expect(screen.getByText('Tech Solutions')).toBeInTheDocument();
        expect(screen.getByText('Personal Lab')).toBeInTheDocument();
    });

    it('switches organization and triggers sync', async () => {
        const { dispatchSpy } = renderWithStore(<WorkspaceSwitcher />);

        // Open dropdown
        fireEvent.click(screen.getByRole('button'));

        // Click Tech Solutions (unique)
        const techBtn = screen.getByText('Tech Solutions');
        fireEvent.click(techBtn);

        // Verify switchOrganization was dispatched
        expect(dispatchSpy).toHaveBeenCalledWith(expect.objectContaining({
            type: 'auth/switchOrganization',
            payload: 'org-2'
        }));

        // Verify data sync thunks were called
        await waitFor(() => {
            expect(mockFetchLeads).toHaveBeenCalled();
            expect(mockFetchTickets).toHaveBeenCalled();
            expect(mockFetchCalls).toHaveBeenCalled();
        });
    });

    it('does nothing if the same organization is clicked', () => {
        const { dispatchSpy } = renderWithStore(<WorkspaceSwitcher />, { activeOrgId: 'org-1' });

        fireEvent.click(screen.getByRole('button'));
        const acmeBtns = screen.getAllByText('Acme Global'); // Found in button AND dropdown
        fireEvent.click(acmeBtns[acmeBtns.length - 1]); // Click the one in the dropdown

        // Should NOT have called switch or sync
        expect(dispatchSpy).not.toHaveBeenCalledWith(expect.objectContaining({
            type: 'auth/switchOrganization'
        }));
    });
});
