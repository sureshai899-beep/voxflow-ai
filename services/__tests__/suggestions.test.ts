import { describe, it, expect, vi, beforeEach } from 'vitest';
import { suggestionsService } from '../suggestions';
import { supabase } from '../../utils/supabase';

vi.mock('../../utils/supabase', () => ({
    supabase: {
        from: vi.fn(() => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    order: vi.fn()
                }))
            })),
            update: vi.fn(() => ({
                eq: vi.fn()
            })),
            delete: vi.fn(() => ({
                eq: vi.fn()
            }))
        }))
    }
}));

describe('SuggestionsService', () => {
    beforeEach(() => vi.clearAllMocks());

    it('gets suggestions', async () => {
        const mockData = [{ id: '1', title: 'Suggestion' }];
        const mockOrder = vi.fn().mockResolvedValue({ data: mockData, error: null });
        const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
        const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
        vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

        const result = await suggestionsService.getSuggestions('org-1');
        expect(result).toEqual(mockData);
    });

    it('updates suggestion status', async () => {
        const mockEq = vi.fn().mockResolvedValue({ error: null });
        const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
        vi.mocked(supabase.from).mockReturnValue({ update: mockUpdate } as any);

        await suggestionsService.updateSuggestionStatus('1', 'In Progress');
        expect(mockUpdate).toHaveBeenCalledWith({ status: 'In Progress' });
    });
});
