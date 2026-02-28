import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiService } from '../api';
import { supabase } from '../../utils/supabase';

// Mock the telemetry config
vi.mock('../../utils/telemetry', () => ({
    telemetryService: {
        emit: vi.fn(),
    },
}));

// Mock the Supabase client
vi.mock('../../utils/supabase', () => {
    return {
        isSupabaseConfigured: true,
        supabase: {
            from: vi.fn(() => ({
                select: vi.fn(() => ({
                    eq: vi.fn(() => ({
                        single: vi.fn(),
                        order: vi.fn(),
                        range: vi.fn()
                    })),
                    single: vi.fn()
                })),
                insert: vi.fn(() => ({
                    select: vi.fn(() => ({
                        single: vi.fn()
                    }))
                })),
                update: vi.fn(() => ({
                    eq: vi.fn()
                })),
                upsert: vi.fn(() => ({
                    select: vi.fn(() => ({
                        single: vi.fn()
                    }))
                })),
                delete: vi.fn(() => ({
                    eq: vi.fn()
                })),
            })),
            storage: {
                from: vi.fn(() => ({
                    upload: vi.fn(),
                    getPublicUrl: vi.fn()
                }))
            }
        }
    }
});

describe('API Service (DataService)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('Reports Management', () => {
        it('fetches reports correctly', async () => {
            const mockData = [{ id: '1', name: 'R1', created_at: new Date().toISOString(), type: 'Usage', status: 'Completed' }];
            const mockOrder = vi.fn().mockResolvedValue({ data: mockData, error: null });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            vi.mocked(supabase.from).mockReturnValue({ select: vi.fn().mockReturnValue({ eq: mockEq }) } as any);

            const result = await apiService.getReports('org_123');
            expect(result).toHaveLength(1);
            expect(result[0].name).toBe('R1');
        });

        it('generates a report entry correctly', async () => {
            const mockData = { id: '123', name: 'Usage Intelligence', type: 'Usage', status: 'Completed', created_at: new Date().toISOString() };
            const mockSingle = vi.fn().mockResolvedValue({ data: mockData, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });

            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            const result = await apiService.generateReport('org_123', { type: 'Usage' });
            expect(result.id).toBe('123');
            expect(result.type).toBe('Usage');
        });
    });

    describe('Quota & Usage', () => {
        it('consumeQuotaUnit increments usage when under limit', async () => {
            const mockSingle = vi.fn().mockResolvedValue({ data: { calls_count: 11 }, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            vi.mocked(supabase.from).mockReturnValue({ upsert: vi.fn().mockReturnValue({ select: mockSelect }) } as any);

            const result = await apiService.consumeQuotaUnit('org_123', 10, 100);
            expect(result.newUsage).toBe(11);
        });

        it('consumeQuotaUnit throws AIError when over limit', async () => {
            await expect(apiService.consumeQuotaUnit('org_123', 100, 100))
                .rejects.toThrow('Neural capacity exhausted');
        });
    });

    describe('CRM & Messaging', () => {
        it('getLeads fetches paginated leads', async () => {
            const mockData = [{ id: 'l1', name: 'Lead' }];
            const mockRange = vi.fn().mockResolvedValue({ data: mockData, count: 1, error: null });
            const mockOrder = vi.fn().mockReturnValue({ range: mockRange });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            vi.mocked(supabase.from).mockReturnValue({ select: vi.fn().mockReturnValue({ eq: mockEq }) } as any);

            const { data } = await apiService.getLeads('org-1');
            expect(data).toHaveLength(1);
        });

        it('createTicket validates and inserts ticket', async () => {
            const mockTicket = { id: 't1', subject: 'Urgent Issue' };
            const mockSingle = vi.fn().mockResolvedValue({ data: mockTicket, error: null });
            vi.mocked(supabase.from).mockReturnValue({ insert: vi.fn().mockReturnValue({ select: vi.fn().mockReturnValue({ single: mockSingle }) }) } as any);

            const result = await apiService.createTicket('org-1', {
                subject: 'Urgent Issue',
                priority: 'High',
                requester: 'user-1'
            } as any);
            expect(result.id).toBe('t1');
        });
    });

    describe('Organization & Admin', () => {
        it('getOrgSettings fetches organization settings', async () => {
            const mockData = { company_name: 'Test' };
            const mockSingle = vi.fn().mockResolvedValue({ data: mockData, error: null });
            vi.mocked(supabase.from).mockReturnValue({ select: vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ single: mockSingle }) }) } as any);

            const result = await apiService.getOrgSettings('org_123');
            expect(result.company_name).toBe('Test');
        });

        it('saveOrgSettings updates settings', async () => {
            const mockSettings = {
                company_name: 'Updated',
                website: 'https://test.com',
                support_email: 'support@test.com',
                timezone: 'UTC',
                retention_period: '30d',
                gdpr_enabled: true
            };
            const mockSingle = vi.fn().mockResolvedValue({ data: { ...mockSettings, id: 'org_123' }, error: null });
            vi.mocked(supabase.from).mockReturnValue({ upsert: vi.fn().mockReturnValue({ select: vi.fn().mockReturnValue({ single: mockSingle }) }) } as any);

            const result = await apiService.saveOrgSettings('org_123', mockSettings);
            expect(result.company_name).toBe('Updated');
        });
    });

    describe('Storage', () => {
        it('uploadFile uploads to storage and returns public URL', async () => {
            const mockFile = new File(['test'], 'test.txt');
            const mockUpload = vi.fn().mockResolvedValue({ data: { path: 'path/to/file' }, error: null });
            const mockGetPublicUrl = vi.fn().mockReturnValue({ data: { publicUrl: 'http://public.url' } });

            vi.mocked(supabase.storage.from).mockReturnValue({
                upload: mockUpload,
                getPublicUrl: mockGetPublicUrl
            } as any);

            const url = await apiService.uploadFile(mockFile, 'test-path');
            expect(url).toBe('http://public.url');
            expect(mockUpload).toHaveBeenCalled();
        });
    });
});
