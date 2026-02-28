import { describe, it, expect, vi, beforeEach } from 'vitest';
import { intentMappingService } from '../intents';
import { supabase } from '../../utils/supabase';

vi.mock('../../utils/supabase', () => ({
    supabase: {
        from: vi.fn(() => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    order: vi.fn()
                }))
            })),
            upsert: vi.fn(() => ({
                select: vi.fn(() => ({
                    single: vi.fn()
                }))
            })),
            delete: vi.fn(() => ({
                eq: vi.fn()
            }))
        }))
    }
}));

describe('IntentMappingService', () => {
    beforeEach(() => vi.clearAllMocks());

    it('gets intents for an organization', async () => {
        const mockData = [{ id: '1', name: 'greeting' }];
        const mockOrder = vi.fn().mockResolvedValue({ data: mockData, error: null });
        const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
        const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
        vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

        const result = await intentMappingService.getIntents('org-1');
        expect(result).toEqual(mockData);
    });

    it('saves an intent via upsert', async () => {
        const mockIntent = { id: '1', name: 'greeting' };
        const mockSingle = vi.fn().mockResolvedValue({ data: mockIntent, error: null });
        const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
        const mockUpsert = vi.fn().mockReturnValue({ select: mockSelect });
        vi.mocked(supabase.from).mockReturnValue({ upsert: mockUpsert } as any);

        const result = await intentMappingService.saveIntent('org-1', mockIntent);
        expect(result).toEqual(mockIntent);
    });
});
