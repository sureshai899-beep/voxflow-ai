import { describe, it, expect, vi, beforeEach } from 'vitest';
import { broadcaster } from '../services/broadcaster';
import { WebSocket, WebSocketServer } from 'ws';

vi.mock('ws');

describe('Broadcaster', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        (broadcaster as any).connectedClients = new Set();
    });

    it('should initialize and register connection listener', () => {
        const mockWss = { on: vi.fn() };
        broadcaster.init(mockWss as any);
        expect(mockWss.on).toHaveBeenCalledWith('connection', expect.any(Function));
    });

    it('should handle client lifecycle and errors', () => {
        const mockWs = {
            on: vi.fn(),
            readyState: 1,
            send: vi.fn()
        };
        const mockWss = { on: (event: string, cb: Function) => cb(mockWs) };

        broadcaster.init(mockWss as any);
        expect((broadcaster as any).connectedClients.has(mockWs)).toBe(true);

        // Simulate close
        const closeHandler = mockWs.on.mock.calls.find(c => c[0] === 'close')[1];
        closeHandler();
        expect((broadcaster as any).connectedClients.has(mockWs)).toBe(false);

        // Simulate error
        (broadcaster as any).connectedClients.add(mockWs);
        const errorHandler = mockWs.on.mock.calls.find(c => c[0] === 'error')[1];
        errorHandler({ message: 'fail' });
        expect((broadcaster as any).connectedClients.has(mockWs)).toBe(false);
    });
});
