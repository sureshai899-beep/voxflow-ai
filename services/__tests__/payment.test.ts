import { describe, it, expect, vi, beforeEach } from 'vitest';
import { paymentService } from '../payment';
import { supabase, isSupabaseConfigured } from '../../utils/supabase';
import { DatabaseError } from '../../utils/errors';
import { billingHistoryData } from '../../utils/mockData';

// Mock logger
vi.mock('../../utils/logger', () => ({
    log: {
        info: vi.fn(),
        debug: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
    }
}));

const mocks = vi.hoisted(() => ({
    isSupabaseConfigured: true,
}));

// Mock Supabase
vi.mock('../../utils/supabase', () => ({
    get isSupabaseConfigured() { return mocks.isSupabaseConfigured; },
    supabase: {
        from: vi.fn(),
    }
}));

// Mock mockData
vi.mock('../../utils/mockData', () => ({
    billingHistoryData: [
        { id: 'inv-1', created_at: '2023-01-01', description: 'Monthly', amount: '$49', status: 'Paid' }
    ]
}));

describe('PaymentService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.useFakeTimers();
        mocks.isSupabaseConfigured = true;
    });

    describe('calculateAmount', () => {
        it('calculates monthly amount correctly', async () => {
            const plan = { name: 'Pro', price: '$49/mo' } as any;
            const result = (paymentService as any).calculateAmount(plan, 'monthly');
            expect(result).toBe(4900);
        });

        it('calculates yearly amount with 20% discount', async () => {
            const plan = { name: 'Pro', price: '$50/mo' } as any;
            // 50 * 12 * 0.8 = 480
            const result = (paymentService as any).calculateAmount(plan, 'yearly');
            expect(result).toBe(48000);
        });
    });

    describe('processPlanSubscription', () => {
        it('falls back to simulation mode when no keys are present', async () => {
            const mockSingle = vi.fn().mockResolvedValue({ data: { organization_id: 'org-1' }, error: null });
            const mockEq = vi.fn().mockReturnValue({ single: mockSingle });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
            const mockUpsert = vi.fn().mockResolvedValue({ error: null });

            vi.mocked(supabase.from).mockImplementation((table: string) => {
                if (table === 'users') return { select: mockSelect } as any;
                if (table === 'subscriptions') return { upsert: mockUpsert } as any;
                return {} as any;
            });

            const plan = { name: 'Enterprise', price: '$499' } as any;
            const promise = paymentService.processPlanSubscription(plan, 'monthly', 'test@test.com');

            // Fast-forward through setTimeouts
            await vi.runAllTimersAsync();

            const result = await promise;
            expect(result.status).toBe('succeeded');
            expect(result.paymentId).toContain('sim_pay_');
            expect(mockUpsert).toHaveBeenCalledWith(expect.objectContaining({
                organization_id: 'org-1',
                plan: 'Enterprise'
            }));
        });
    });

    describe('getBillingHistory', () => {
        it('returns mock data when supabase is not configured', async () => {
            mocks.isSupabaseConfigured = false;
            const result = await paymentService.getBillingHistory('org-1');
            expect(result[0].id).toBe('inv-1');
            expect(result[0].invoice_pdf).toBe('#');
        });

        it('fetches from supabase when configured', async () => {
            mocks.isSupabaseConfigured = true;
            const mockDbInvoices = [
                { id: 'db-1', created_at: '2023-10-01', description: 'Renew', amount: '$20', status: 'Paid', invoice_url: 'url' }
            ];

            const mockOrder = vi.fn().mockResolvedValue({ data: mockDbInvoices, error: null });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            vi.mocked(supabase.from).mockReturnValue({ select: vi.fn(() => ({ eq: mockEq })) } as any);

            const result = await paymentService.getBillingHistory('org-1');
            expect(result[0].id).toBe('db-1');
            expect(result[0].invoice_pdf).toBe('url');
        });

        it('throws DatabaseError on failure', async () => {
            mocks.isSupabaseConfigured = true;
            const mockOrder = vi.fn().mockResolvedValue({ data: null, error: { message: 'Fetch fail' } });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            vi.mocked(supabase.from).mockReturnValue({ select: vi.fn(() => ({ eq: mockEq })) } as any);

            await expect(paymentService.getBillingHistory('org-1')).rejects.toThrow(DatabaseError);
        });
    });
});
