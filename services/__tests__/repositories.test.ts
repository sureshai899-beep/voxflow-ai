import { describe, it, expect, vi, beforeEach } from 'vitest';
import { leadRepo, ticketRepo, teamRepo } from '../repositories';
import { supabase } from '../../utils/supabase';
import { DatabaseError } from '../../utils/errors';

vi.mock('../../utils/supabase', () => ({
    supabase: {
        from: vi.fn(() => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    range: vi.fn(() => ({
                        order: vi.fn()
                    })),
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
            })),
            update: vi.fn(() => ({
                eq: vi.fn(() => ({
                    select: vi.fn(() => ({
                        single: vi.fn()
                    }))
                }))
            }))
        })),
        isSupabaseConfigured: true
    },
    isSupabaseConfigured: true
}));

describe('Repositories', () => {
    beforeEach(() => vi.clearAllMocks());

    describe('LeadRepository', () => {
        it('gets all leads with pagination', async () => {
            const mockData = [{ id: '1' }];
            const mockOrder = vi.fn().mockResolvedValue({ data: mockData, count: 1, error: null });
            const mockRange = vi.fn().mockReturnValue({ order: mockOrder });
            const mockEq = vi.fn().mockReturnValue({ range: mockRange });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            const result = await leadRepo.getAll('org-1', 0, 10);
            expect(result.data).toEqual(mockData);
            expect(mockRange).toHaveBeenCalledWith(0, 9);
        });

        it('throws DatabaseError on failure', async () => {
            const mockOrder = vi.fn().mockResolvedValue({ data: null, error: { message: 'Fail' } });
            const mockRange = vi.fn().mockReturnValue({ order: mockOrder });
            const mockEq = vi.fn().mockReturnValue({ range: mockRange });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            await expect(leadRepo.getAll('org-1', 0, 10)).rejects.toThrow(DatabaseError);
        });
    });

    describe('TicketRepository', () => {
        it('creates a ticket correctly', async () => {
            const mockTicket = { id: 't-1', subject: 'Broken' } as any;
            const mockSingle = vi.fn().mockResolvedValue({ data: mockTicket, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });

            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            const result = await ticketRepo.create('org-1', { subject: 'Broken' } as any);
            expect(result).toEqual(mockTicket);
        });
    });

    describe('TeamRepository', () => {
        it('updates user status', async () => {
            const mockUser = { id: 'u-1', status: 'online' };
            const mockSingle = vi.fn().mockResolvedValue({ data: mockUser, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockEq = vi.fn().mockReturnValue({ select: mockSelect });
            const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ update: mockUpdate } as any);

            const result = await teamRepo.setStatus('u-1', 'online');
            expect(result.status).toBe('online');
        });
    });
});
