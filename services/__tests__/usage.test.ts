import { describe, it, expect, vi, beforeEach } from 'vitest';
import { usageService } from '../usage';
import { supabase } from '../../utils/supabase';

vi.mock('../../utils/supabase', () => ({
    supabase: {
        from: vi.fn(() => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    order: vi.fn(() => ({
                        limit: vi.fn()
                    }))
                }))
            })),
            insert: vi.fn(() => ({
                select: vi.fn(() => ({
                    single: vi.fn()
                }))
            })),
            rpc: vi.fn()
        })),
        isSupabaseConfigured: true,
        rpc: vi.fn()
    },
    isSupabaseConfigured: true
}));

describe('UsageService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getHistory', () => {
        it('returns history from Supabase when configured', async () => {
            const mockData = [{ date: '2023-01-01', count: 10, latency: 150 }];
            const mockLimit = vi.fn().mockResolvedValue({ data: mockData, error: null });
            const mockOrder = vi.fn().mockReturnValue({ limit: mockLimit });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            const result = await usageService.getHistory('org-1', 7);
            expect(result).toEqual(mockData);
        });

        it('seeds history if none exists in Supabase', async () => {
            const mockLimit = vi.fn().mockResolvedValue({ data: [], error: null });
            const mockOrder = vi.fn().mockReturnValue({ limit: mockLimit });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

            // Fix the mock chain to include insert
            vi.mocked(supabase.from).mockReturnValue({
                select: mockSelect,
                insert: vi.fn().mockResolvedValue({ error: null })
            } as any);

            const result = await usageService.getHistory('org-1', 1);
            expect(result).toHaveLength(1);
            expect(supabase.from).toHaveBeenCalledWith('usage_history');
        });

        it('returns simulated history when seed fails', async () => {
            vi.mocked(supabase.from).mockReturnValue({
                select: vi.fn().mockReturnValue({
                    eq: vi.fn().mockReturnValue({
                        order: vi.fn().mockReturnValue({
                            limit: vi.fn().mockResolvedValue({ data: null, error: { message: 'Fail' } })
                        })
                    })
                }),
                insert: vi.fn().mockResolvedValue({ error: { message: 'Insert Fail' } })
            } as any);

            const result = await usageService.getHistory('org-1', 5);
            expect(result).toHaveLength(5); // Simulated fallback
        });
    });

    describe('incrementUsage', () => {
        it('calls the increment_usage RPC', async () => {
            vi.mocked(supabase.rpc).mockResolvedValue({ data: null, error: null });

            await usageService.incrementUsage('org-1');
            expect(supabase.rpc).toHaveBeenCalledWith('increment_usage', expect.any(Object));
        });

        it('logs error when RPC fails', async () => {
            const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
            vi.mocked(supabase.rpc).mockResolvedValue({ data: null, error: { message: 'RPC Failed' } });

            await usageService.incrementUsage('org-1');
            expect(consoleSpy).toHaveBeenCalled();
        });
    });
});
