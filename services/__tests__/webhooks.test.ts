import { describe, it, expect, vi, beforeEach } from 'vitest';
import { webhookService } from '../webhooks';
import { supabase } from '../../utils/supabase';
import { DatabaseError } from '../../utils/errors';

// Mock logger
vi.mock('../../utils/logger', () => ({
    log: {
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
    }
}));

// Mock Supabase
vi.mock('../../utils/supabase', () => ({
    supabase: {
        from: vi.fn(),
    }
}));

// Mock global fetch
global.fetch = vi.fn();

// Mock crypto
const mockGetRandomValues = vi.fn((arr: Uint8Array) => arr);
Object.defineProperty(global, 'crypto', {
    value: { getRandomValues: mockGetRandomValues }
});

describe('WebhookService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('createWebhook', () => {
        it('successfully creates a webhook', async () => {
            const mockDbWebhook = {
                id: 'wh-1',
                url: 'https://test.com',
                events: ['event.one'],
                status: 'active'
            };

            const mockSingle = vi.fn().mockResolvedValue({ data: mockDbWebhook, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            vi.mocked(supabase.from).mockReturnValue({ insert: vi.fn(() => ({ select: mockSelect })) } as any);

            const result = await webhookService.createWebhook('org-1', 'https://test.com', ['event.one']);

            expect(result.id).toBe('wh-1');
            expect(result.status).toBe('Active');
        });

        it('throws DatabaseError on failure', async () => {
            const mockSingle = vi.fn().mockResolvedValue({ data: null, error: { message: 'Insert failed' } });
            vi.mocked(supabase.from).mockReturnValue({ insert: vi.fn(() => ({ select: vi.fn(() => ({ single: mockSingle })) })) } as any);

            await expect(webhookService.createWebhook('o', 'u', [])).rejects.toThrow(DatabaseError);
        });
    });

    describe('listWebhooks', () => {
        it('returns mapped webhooks', async () => {
            const mockDbHooks = [
                { id: '1', url: 'u1', events: [], status: 'active', created_at: '2023' },
                { id: '2', url: 'u2', events: [], status: 'failing', created_at: '2023' }
            ];

            const mockOrder = vi.fn().mockResolvedValue({ data: mockDbHooks, error: null });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            vi.mocked(supabase.from).mockReturnValue({ select: vi.fn(() => ({ eq: mockEq })) } as any);

            const result = await webhookService.listWebhooks('org-1');
            expect(result).toHaveLength(2);
            expect(result[0].status).toBe('Active');
            expect(result[1].status).toBe('Failing');
        });
    });

    describe('triggerWebhook', () => {
        it('returns early if no webhooks are subscribed', async () => {
            const mockContains = vi.fn().mockResolvedValue({ data: [], error: null });
            const mockEq2 = vi.fn().mockReturnValue({ contains: mockContains });
            const mockEq1 = vi.fn().mockReturnValue({ eq: mockEq2 });
            vi.mocked(supabase.from).mockReturnValue({ select: vi.fn(() => ({ eq: mockEq1 })) } as any);

            await webhookService.triggerWebhook('org-1', 'test.event', { foo: 'bar' });
            expect(global.fetch).not.toHaveBeenCalled();
        });

        it('calls deliverWebhook for matching webhooks', async () => {
            const mockWebhooks = [
                { id: 'wh-1', url: 'https://target.com', secret: 'key' }
            ];

            const mockContains = vi.fn().mockResolvedValue({ data: mockWebhooks, error: null });
            const mockEq2 = vi.fn().mockReturnValue({ contains: mockContains });
            const mockEq1 = vi.fn().mockReturnValue({ eq: mockEq2 });

            const mockUpdateEq = vi.fn().mockResolvedValue({ error: null });
            const mockUpdate = vi.fn().mockReturnValue({ eq: mockUpdateEq });

            vi.mocked(supabase.from).mockImplementation((table: string) => {
                if (table === 'webhooks') return { select: vi.fn(() => ({ eq: mockEq1 })), update: mockUpdate } as any;
                return {} as any;
            });

            vi.mocked(global.fetch).mockResolvedValue({ ok: true } as any);

            await webhookService.triggerWebhook('org-1', 'event.t', { data: 1 });
            expect(global.fetch).toHaveBeenCalledWith('https://target.com', expect.any(Object));
            expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ status: 'active' }));
        });

        it('marks status as failing if fetch fails', async () => {
            const mockWebhooks = [{ id: 'wh-1', url: 'https://bad.com', secret: 'k' }];
            const mockContains = vi.fn().mockResolvedValue({ data: mockWebhooks, error: null });
            vi.mocked(supabase.from).mockReturnValue({
                select: vi.fn(() => ({ eq: vi.fn(() => ({ eq: vi.fn(() => ({ contains: mockContains })) })) })),
                update: vi.fn(() => ({ eq: vi.fn().mockResolvedValue({ error: null }) }))
            } as any);

            vi.mocked(global.fetch).mockResolvedValue({ ok: false, status: 500 } as any);

            await webhookService.triggerWebhook('org-1', 'e', {});

            // Check fail update called
            const updateSpy = vi.mocked(supabase.from('webhooks').update);
            expect(updateSpy).toHaveBeenCalledWith(expect.objectContaining({ status: 'failing' }));
        });
    });
});
