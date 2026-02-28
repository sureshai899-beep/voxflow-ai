import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import LiveVoiceAgent from '../LiveVoiceAgent';

// Mock components/ui
vi.mock('./ui.tsx', () => ({
    Button: ({ children, onClick, className }: any) => <button onClick={onClick} className={className}>{children}</button>,
    Card: ({ children, className }: any) => <div className={className}>{children}</div>,
}));

// Mock framer-motion
vi.mock('framer-motion', () => ({
    motion: {
        div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    },
    AnimatePresence: ({ children }: any) => children,
}));

const { mockConnect } = vi.hoisted(() => ({
    mockConnect: vi.fn().mockImplementation(() => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve({
                    sendRealtimeInput: vi.fn(),
                    close: vi.fn(),
                });
            }, 10);
        });
    })
}));

vi.mock('@google/genai', () => ({
    GoogleGenAI: class {
        live = {
            connect: mockConnect,
        };
    },
    Modality: { AUDIO: 'AUDIO' },
}));

// Mock AudioContext
const mockMediaStreamSource = { connect: vi.fn() };
const mockScriptProcessor = { onaudioprocess: null, connect: vi.fn() };

class MockAudioContext {
    state = 'running';
    resume = vi.fn().mockResolvedValue(undefined);
    close = vi.fn().mockResolvedValue(undefined);
    createBuffer = vi.fn().mockReturnValue({ getChannelData: () => new Float32Array(100) });
    createBufferSource = vi.fn().mockReturnValue({ buffer: null, connect: vi.fn(), start: vi.fn(), stop: vi.fn() });
    createMediaStreamSource = vi.fn().mockReturnValue(mockMediaStreamSource);
    createScriptProcessor = vi.fn().mockReturnValue(mockScriptProcessor);
    destination = {};
    currentTime = 0;
}

(window as any).AudioContext = MockAudioContext;
(window as any).webkitAudioContext = MockAudioContext;

// Mock navigator.mediaDevices
Object.defineProperty(navigator, 'mediaDevices', {
    value: {
        getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [] }),
    },
    writable: true
});

const renderWithStore = (ui: React.ReactElement) => {
    const store = configureStore({
        reducer: {
            usage: () => ({ callsCount: 0, limit: 100 }),
            auth: () => ({ activeOrgId: 'org-1' }),
            notifications: (state = [], action) => state,
        }
    });

    return render(<Provider store={store}>{ui}</Provider>);
};

describe('LiveVoiceAgent Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.stubEnv('VITE_GEMINI_API_KEY', 'test-key');
    });

    it('does not render when !isOpen', () => {
        const { container } = renderWithStore(<LiveVoiceAgent isOpen={false} onClose={vi.fn()} />);
        expect(container.firstChild).toBeNull();
    });

    it('renders and attempts to connect when isOpen', async () => {
        renderWithStore(<LiveVoiceAgent isOpen={true} onClose={vi.fn()} />);

        expect(screen.getByText('VoxAssist AI')).toBeInTheDocument();

        await waitFor(() => {
            expect(mockConnect).toHaveBeenCalled();
        }, { timeout: 2000 });
    });

    it('shows quota exceeded state if callsCount >= limit', () => {
        const store = configureStore({
            reducer: {
                usage: () => ({ callsCount: 150, limit: 100 }),
                auth: () => ({ activeOrgId: 'org-1' }),
                notifications: (state = [], action) => state,
            }
        });

        render(
            <Provider store={store}>
                <LiveVoiceAgent isOpen={true} onClose={vi.fn()} />
            </Provider>
        );

        expect(screen.getByText('Quota Breached')).toBeInTheDocument();
        expect(screen.getByText('Inference Restricted')).toBeInTheDocument();
    });

    it('toggles mute state', async () => {
        renderWithStore(<LiveVoiceAgent isOpen={true} onClose={vi.fn()} />);
        const muteBtn = await screen.findByText('Mic Active');

        fireEvent.click(muteBtn);
        expect(await screen.findByText('Mic Muted')).toBeInTheDocument();
    });

    it('calls onClose when Terminate is clicked', () => {
        const onClose = vi.fn();
        renderWithStore(<LiveVoiceAgent isOpen={true} onClose={onClose} />);
        const terminateBtn = screen.getByText('Terminate');

        fireEvent.click(terminateBtn);
        expect(onClose).toHaveBeenCalled();
    });
});
