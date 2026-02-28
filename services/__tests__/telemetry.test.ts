import { describe, it, expect, vi, beforeEach } from 'vitest';
import { telemetryLogService } from '../telemetry';
import { supabase } from '../../utils/supabase';
import { DatabaseError } from '../../utils/errors';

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
            insert: vi.fn(),
            delete: vi.fn(() => ({
                eq: vi.fn()
            }))
        }))
    }
}));

describe('TelemetryLogService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('getLogs', () => {
        it('fetches telemetry logs for an organization', async () => {
            const mockData = [{ id: 'log-1', message: 'test' }];
            const mockLimit = vi.fn().mockResolvedValue({ data: mockData, error: null });
            const mockOrder = vi.fn().mockReturnValue({ limit: mockLimit });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            const logs = await telemetryLogService.getLogs('org-1');
            expect(logs).toEqual(mockData);
            expect(mockLimit).toHaveBeenCalledWith(100);
        });

        it('throws DatabaseError on failure', async () => {
            const mockLimit = vi.fn().mockResolvedValue({ data: null, error: { message: 'Fail' } });
            const mockOrder = vi.fn().mockReturnValue({ limit: mockLimit });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            await expect(telemetryLogService.getLogs('org-1')).rejects.toThrow(DatabaseError);
        });
    });

    describe('log', () => {
        it('inserts a log entry successfully', async () => {
            const mockInsert = vi.fn().mockResolvedValue({ error: null });
            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            await telemetryLogService.log('org-1', 'node-1', 'msg', 'info', { key: 'val' });
            expect(mockInsert).toHaveBeenCalledWith([expect.objectContaining({
                message: 'msg',
                severity: 'info'
            })]);
        });
    });

    describe('clearLogs', () => {
        it('deletes logs for an organization', async () => {
            const mockEq = vi.fn().mockResolvedValue({ error: null });
            const mockDelete = vi.fn().mockReturnValue({ eq: mockEq });
            vi.mocked(supabase.from).mockReturnValue({ delete: mockDelete } as any);

            await telemetryLogService.clearLogs('org-1');
            expect(mockDelete).toHaveBeenCalled();
            expect(mockEq).toHaveBeenCalledWith('organization_id', 'org-1');
        });
    });
});
