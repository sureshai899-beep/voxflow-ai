import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Navbar from '../Navbar';
import { authService } from '../../services/auth';

// Mock authService
vi.mock('../../services/auth', () => ({
    authService: {
        signOut: vi.fn().mockResolvedValue(undefined),
    }
}));

// Mock framer-motion to avoid animation lag/issues
vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, className, ...props }: any) => <div className={className} {...props}>{children}</div>,
    },
    AnimatePresence: ({ children }: any) => children,
}));

const renderWithProviders = (ui: React.ReactElement, { isAuthenticated = false, user = null } = {}) => {
    const store = configureStore({
        reducer: {
            auth: (state = { isAuthenticated, user }, action: any) => {
                if (action.type === 'auth/setAuth') return { ...state, ...action.payload };
                return state;
            }
        }
    });

    return render(
        <Provider store={store}>
            <BrowserRouter>{ui}</BrowserRouter>
        </Provider>
    );
};

describe('Navbar Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders brand logo and public links when not authenticated', () => {
        renderWithProviders(<Navbar />);
        expect(screen.getByText('VoxFlow')).toBeInTheDocument();
        expect(screen.getByText('Platform')).toBeInTheDocument();
        expect(screen.getByText('Pricing')).toBeInTheDocument();
        expect(screen.getByText('Sign In')).toBeInTheDocument();
    });

    it('renders Console and Disconnect when authenticated', () => {
        renderWithProviders(<Navbar />, { isAuthenticated: true, user: { name: 'Vibhor' } });
        expect(screen.getByText('Console')).toBeInTheDocument();
        expect(screen.getByText('Disconnect')).toBeInTheDocument();
        expect(screen.queryByText('Sign In')).not.toBeInTheDocument();
    });

    it('calls authService.signOut when Disconnect is clicked', async () => {
        renderWithProviders(<Navbar />, { isAuthenticated: true, user: { name: 'Vibhor' } });
        const disconnectBtn = screen.getByText('Disconnect');
        fireEvent.click(disconnectBtn);

        await waitFor(() => {
            expect(authService.signOut).toHaveBeenCalled();
        });
    });

    it('toggles mobile menu on click', async () => {
        // Force mobile view via resize or just check the button existence
        // Navbar uses md:hidden for the mobile button
        // In jsdom we can't easily "resize" to hide md, but we can check if the button exists
        const { container } = renderWithProviders(<Navbar />);

        // Find the menu button (usually has Menu lucide icon)
        // The button has no text, so we find it by its child or class
        const menuBtn = container.querySelector('.md\\:hidden');
        expect(menuBtn).toBeInTheDocument();

        // Clicking it should show the mobile menu (AnimatePresence)
        if (menuBtn) {
            fireEvent.click(menuBtn);
            // Wait for navigation links in mobile menu (which are large uppercase text 4xl)
            await waitFor(() => {
                expect(screen.getAllByText('Platform')).toHaveLength(2); // One in desktop, one in mobile
            });
        }
    });

    it('changes style on scroll', async () => {
        const { container } = renderWithProviders(<Navbar />);
        const nav = container.querySelector('nav');

        // Initial state
        expect(nav).toHaveClass('max-w-[1400px]');

        // Dispatch scroll event
        window.scrollY = 100;
        fireEvent.scroll(window);

        // Check if it switched to scrolled state (max-w-[1200px])
        await waitFor(() => {
            expect(nav).toHaveClass('max-w-[1200px]');
        });
    });
});
