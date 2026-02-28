import { describe, it, expect, vi, beforeEach } from 'vitest';
import { faqService } from '../faq';
import { supabase } from '../../utils/supabase';
import { DatabaseError } from '../../utils/errors';

vi.mock('../../utils/supabase', () => ({
    supabase: {
        from: vi.fn(() => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    order: vi.fn()
                }))
            })),
            insert: vi.fn(() => ({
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

describe('FAQService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getFaqs', () => {
        it('fetches FAQs for an organization', async () => {
            const mockData = [{ id: '1', question: 'What is this?' }];
            const mockOrder = vi.fn().mockResolvedValue({ data: mockData, error: null });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            const result = await faqService.getFaqs('org-1');
            expect(result).toEqual(mockData);
        });
    });

    describe('addFaq', () => {
        it('adds a new FAQ item', async () => {
            const mockItem = { id: '2', question: 'How?' };
            const mockSingle = vi.fn().mockResolvedValue({ data: mockItem, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });
            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            const result = await faqService.addFaq('org-1', { question: 'How?' });
            expect(result).toEqual(mockItem);
        });
    });

    describe('deleteFaq', () => {
        it('deletes an FAQ item by id', async () => {
            const mockEq = vi.fn().mockResolvedValue({ error: null });
            const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
            vi.mocked(supabase.from).mockReturnValue({ delete: mockDelete } as any);

            await faqService.deleteFaq('1');
            expect(mockDelete).toHaveBeenCalled();
        });
    });
});
