import { describe, it, expect, vi, beforeEach } from 'vitest';
import { workflowService } from '../workflows';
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
            update: vi.fn(() => ({
                eq: vi.fn()
            })),
            insert: vi.fn()
        }))
    }
}));

describe('WorkflowService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getEscalationRules', () => {
        it('fetches rules for an organization', async () => {
            const mockData = [{ id: 'rule-1', name: 'Urgent' }];
            const mockEq = vi.fn().mockResolvedValue({ data: mockData, error: null });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            const result = await workflowService.getEscalationRules('org-1');
            expect(result).toEqual(mockData);
        });
    });

    describe('toggleEmailAutomation', () => {
        it('updates the enabled status of an automation', async () => {
            const mockEq = vi.fn().mockResolvedValue({ error: null });
            const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ update: mockUpdate } as any);

            await workflowService.toggleEmailAutomation('auto-1', true);
            expect(mockUpdate).toHaveBeenCalledWith({ enabled: true });
        });

        it('throws DatabaseError if update fails', async () => {
            const mockEq = vi.fn().mockResolvedValue({ error: { message: 'Fail' } });
            const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ update: mockUpdate } as any);

            await expect(workflowService.toggleEmailAutomation('auto-1', true)).rejects.toThrow(DatabaseError);
        });
    });

    describe('logEmailDispatch', () => {
        it('inserts a log entry successfully', async () => {
            const mockInsert = vi.fn().mockResolvedValue({ error: null });
            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            await workflowService.logEmailDispatch('org-1', 'auto-1', 'test_event', 'user@test.com');
            expect(mockInsert).toHaveBeenCalledWith([expect.objectContaining({
                recipient: 'user@test.com'
            })]);
        });
    });
});
