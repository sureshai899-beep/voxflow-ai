import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from '../Dashboard';

// Mock RTK Query hooks
vi.mock('../../store/apiSlice', () => ({
    useGetLeadsQuery: vi.fn(() => ({ data: [], isLoading: false })),
    useGetTicketsQuery: vi.fn(() => ({ data: [], isLoading: false })),
    useGetCallsQuery: vi.fn(() => ({ data: [], isLoading: false })),
}));

// Mock framer-motion
vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
    AnimatePresence: ({ children }: any) => children,
}));

// Mock Recharts
vi.mock('recharts', () => ({
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
    AreaChart: ({ children }: any) => <div data-testid="area-chart">{children}</div>,
    Area: () => null,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
}));

const renderWithStore = (ui: React.ReactElement, { callsCount = 10, limit = 100 } = {}) => {
    const store = configureStore({
        reducer: {
            usage: () => ({ callsCount, limit }),
            auth: () => ({ activeOrgId: 'org-1', user: { role: 'Admin' } }),
            notifications: (state = [], action) => state,
            leads: (state = { items: [] }, action) => state,
            tickets: (state = { items: [] }, action) => state,
            roles: () => ({ matrix: { agent_manage: { Admin: true } }, roles: [] }),
        }
    });

    return render(
        <Provider store={store}>
            <BrowserRouter>{ui}</BrowserRouter>
        </Provider>
    );
};

describe('Dashboard Page', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();

        // Mock getElementById and getBoundingClientRect for OnboardingTour
        document.getElementById = vi.fn().mockReturnValue({
            getBoundingClientRect: () => ({
                top: 10, left: 10, width: 10, height: 10, bottom: 20, right: 20
            }),
            scrollIntoView: vi.fn(),
        });
    });

    it('renders metric cards with correct data', () => {
        renderWithStore(<Dashboard />, { callsCount: 1234, limit: 10000 });

        expect(screen.getByText('Infrastructure Core')).toBeInTheDocument();
        // usage.callsCount is 1234, chart renders it as "1,234"
        expect(screen.getByText('1,234')).toBeInTheDocument();
        expect(screen.getByText('Active Channels')).toBeInTheDocument();
    });

    it('shows onboarding tour if not seen', () => {
        // Ensure isLoading is false so tour shows
        renderWithStore(<Dashboard />);
        expect(screen.getByText('Your Command Center')).toBeInTheDocument();
    });

    it('toggles voice agent modal', async () => {
        renderWithStore(<Dashboard />);

        // The "Deploy Test Node" button
        const deployBtn = screen.getByText('Deploy Test Node');
        fireEvent.click(deployBtn);

        // Modal title
        expect(screen.getByText('VoxAssist AI')).toBeInTheDocument();
    });

    it('renders interaction pulse chart', () => {
        renderWithStore(<Dashboard />);
        expect(screen.getByText('Interaction Pulse')).toBeInTheDocument();
        expect(screen.getByTestId('area-chart')).toBeInTheDocument();
    });

    it('shows capacity progress bar', () => {
        renderWithStore(<Dashboard />, { callsCount: 50, limit: 100 });
        expect(screen.getByText(/50 \/ 100/)).toBeInTheDocument();
    });
});
