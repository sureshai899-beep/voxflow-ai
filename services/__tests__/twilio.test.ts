import { describe, it, expect, vi, beforeEach } from 'vitest';
import { twilioService } from '../twilio';
import { supabase } from '../../utils/supabase';
import { DatabaseError } from '../../utils/errors';

vi.mock('../../utils/supabase', () => ({
    supabase: {
        from: vi.fn(() => ({
            insert: vi.fn(() => ({
                select: vi.fn(() => ({
                    single: vi.fn()
                }))
            })),
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    order: vi.fn()
                }))
            })),
            delete: vi.fn(() => ({
                eq: vi.fn()
            })),
            update: vi.fn(() => ({
                eq: vi.fn()
            }))
        }))
    }
}));

describe('TwilioService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.useFakeTimers();
    });

    describe('searchAvailableNumbers', () => {
        it('returns a list of simulated numbers after a delay', async () => {
            const searchPromise = twilioService.searchAvailableNumbers('212');

            await vi.advanceTimersByTimeAsync(800);
            const numbers = await searchPromise;

            expect(numbers).toHaveLength(5);
            expect(numbers[0]).toContain('+1 (212)');
        });

        it('returns 5 numbers even for invalid area code (simulation behavior)', async () => {
            const searchPromise = twilioService.searchAvailableNumbers('000');
            await vi.advanceTimersByTimeAsync(800);
            const numbers = await searchPromise;
            expect(numbers).toHaveLength(5);
        });
    });

    describe('provisionNumber', () => {
        it('successfully provisions a number and saves to DB', async () => {
            const mockNumber = { id: '1', number: '+18005550199', status: 'active' };
            const mockSingle = vi.fn().mockResolvedValue({ data: mockNumber, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });

            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            const result = await twilioService.provisionNumber('org-1', '+18005550199', 'Support');

            expect(result).toEqual(mockNumber);
            expect(mockInsert).toHaveBeenCalledWith([expect.objectContaining({
                organization_id: 'org-1',
                number: '+18005550199'
            })]);
        });

        it('throws DatabaseError when insert fails', async () => {
            const mockSingle = vi.fn().mockResolvedValue({ data: null, error: { message: 'DB Error' } });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });

            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            await expect(twilioService.provisionNumber('org-1', 'num')).rejects.toThrow(DatabaseError);
        });
    });

    describe('listProvisionedNumbers', () => {
        it('fetches sorted numbers for an organization', async () => {
            const mockData = [{ id: '1', number: '123' }];
            const mockOrder = vi.fn().mockResolvedValue({ data: mockData, error: null });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            const result = await twilioService.listProvisionedNumbers('org-1');
            expect(result).toEqual(mockData);
        });

        it('throws DatabaseError when database call fails', async () => {
            vi.mocked(supabase.from).mockReturnValue({
                select: vi.fn().mockReturnValue({
                    eq: vi.fn().mockReturnValue({
                        order: vi.fn().mockResolvedValue({ data: null, error: { message: 'Fail' } })
                    })
                })
            } as any);

            await expect(twilioService.listProvisionedNumbers('org-1')).rejects.toThrow(DatabaseError);
        });
    });

    describe('releaseNumber', () => {
        it('deletes number from database', async () => {
            const mockEq = vi.fn().mockResolvedValue({ error: null });
            const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ delete: mockDelete } as any);

            await twilioService.releaseNumber('num-id');
            expect(mockDelete).toHaveBeenCalled();
        });

        it('throws DatabaseError on deletion failure', async () => {
            vi.mocked(supabase.from).mockReturnValue({
                delete: vi.fn().mockReturnValue({
                    eq: vi.fn().mockResolvedValue({ error: { message: 'Failed' } })
                })
            } as any);

            await expect(twilioService.releaseNumber('id')).rejects.toThrow(DatabaseError);
        });
    });
});
