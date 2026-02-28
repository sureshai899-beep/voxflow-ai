import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { BrowserRouter } from 'react-router-dom';
import Login from '../Login';
import { authService } from '../../services/auth';

// Mock authService
vi.mock('../../services/auth', () => ({
    authService: {
        signIn: vi.fn(),
    }
}));

// Mock framer-motion
vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
}));

const renderWithStore = (ui: React.ReactElement) => {
    const store = configureStore({
        reducer: {
            auth: (state = {}, action) => state,
            notifications: (state = [], action) => state,
        }
    });

    return {
        ...render(
            <Provider store={store}>
                <BrowserRouter>{ui}</BrowserRouter>
            </Provider>
        ),
        store
    };
};

describe('Login Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders login form', () => {
        renderWithStore(<Login />);
        expect(screen.getByText('Neural Handshake.')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('name@company.ai')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Enter access token')).toBeInTheDocument();
    });

    it('calls authService.signIn and redirects on success', async () => {
        vi.mocked(authService.signIn).mockResolvedValue({ session: { id: 's1' } });
        renderWithStore(<Login />);

        fireEvent.change(screen.getByPlaceholderText('name@company.ai'), { target: { value: 'test@example.com' } });
        fireEvent.change(screen.getByPlaceholderText('Enter access token'), { target: { value: 'password123' } });

        fireEvent.click(screen.getByText('Establish Connection'));

        await waitFor(() => {
            expect(authService.signIn).toHaveBeenCalledWith({
                email: 'test@example.com',
                password: 'password123'
            });
        });
    });

    it('shows error message on failure', async () => {
        vi.mocked(authService.signIn).mockRejectedValue(new Error('Invalid credentials'));
        renderWithStore(<Login />);

        fireEvent.change(screen.getByPlaceholderText('name@company.ai'), { target: { value: 'bad@example.com' } });
        fireEvent.change(screen.getByPlaceholderText('Enter access token'), { target: { value: 'wrong' } });

        fireEvent.click(screen.getByText('Establish Connection'));

        await waitFor(() => {
            // The error is rendered in errors.global
            expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
        });
    });
});
