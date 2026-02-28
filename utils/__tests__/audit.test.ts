import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { recordAction } from '../../utils/audit';

// ── Mock dependencies ─────────────────────────────────────────────────────────
// Mock the supabase client to avoid real network calls
vi.mock('../../utils/supabase.ts', () => ({
    supabase: {
        from: vi.fn(() => ({
            insert: vi.fn().mockResolvedValue({ error: null }),
        })),
    },
}));

// Mock the logger to suppress output and allow assertion
vi.mock('../../utils/logger.ts', () => ({
    log: {
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
        debug: vi.fn(),
        fatal: vi.fn(),
    },
    default: {
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
        debug: vi.fn(),
        fatal: vi.fn(),
    },
}));

const mockUser = {
    id: 'user-123',
    organization_id: 'org-456',
    name: 'Alice Smith',
    email: 'alice@voxflow.ai',
    avatar: 'https://avatar.url',
};

// ── Tests ─────────────────────────────────────────────────────────────────────
describe('recordAction (audit)', () => {
    let localStorageMock: Storage;

    beforeEach(() => {
        // Provide a fresh localStorage mock each test
        const store: Record<string, string> = {};
        localStorageMock = {
            getItem: vi.fn((key) => store[key] ?? null),
            setItem: vi.fn((key, value) => { store[key] = value; }),
            removeItem: vi.fn((key) => { delete store[key]; }),
            clear: vi.fn(() => { Object.keys(store).forEach(k => delete store[k]); }),
            length: 0,
            key: vi.fn(),
        };
        vi.stubGlobal('localStorage', localStorageMock);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('does nothing when user is null', async () => {
        const { supabase } = await import('../../utils/supabase.ts');
        await recordAction('Test Action', 'some details', null);
        expect(supabase.from).not.toHaveBeenCalled();
    });

    it('does nothing when user has no organization_id', async () => {
        const { supabase } = await import('../../utils/supabase.ts');
        vi.clearAllMocks();
        await recordAction('Test Action', 'details', { id: 'u1', name: 'Bob' });
        expect(supabase.from).not.toHaveBeenCalled();
    });

    it('calls supabase insert with correct data', async () => {
        const { supabase } = await import('../../utils/supabase.ts');
        vi.clearAllMocks();

        const insertMock = vi.fn().mockResolvedValue({ error: null });
        (supabase.from as any).mockReturnValue({ insert: insertMock });

        await recordAction('Settings Updated', 'Profile changed', mockUser);

        expect(supabase.from).toHaveBeenCalledWith('activity_logs');
        expect(insertMock).toHaveBeenCalledTimes(1);
        const payload = insertMock.mock.calls[0][0][0];
        expect(payload.organization_id).toBe('org-456');
        expect(payload.user_id).toBe('user-123');
        expect(payload.action).toBe('Settings Updated');
        expect(payload.details.text).toBe('Profile changed');
    });

    it('falls back to localStorage on supabase error', async () => {
        const { supabase } = await import('../../utils/supabase.ts');
        vi.clearAllMocks();

        const insertMock = vi.fn().mockResolvedValue({ error: { message: 'DB unavailable' } });
        (supabase.from as any).mockReturnValue({ insert: insertMock });

        await recordAction('Failed Action', 'detail', mockUser);

        expect(localStorageMock.setItem).toHaveBeenCalledWith(
            'vox_audit_trail',
            expect.stringContaining('Failed Action')
        );
    });

    it('caps the localStorage audit trail at 100 entries', async () => {
        const { supabase } = await import('../../utils/supabase.ts');
        vi.clearAllMocks();

        // Simulate a database error to force localStorage fallback
        const insertMock = vi.fn().mockResolvedValue({ error: { message: 'fail' } });
        (supabase.from as any).mockReturnValue({ insert: insertMock });

        // Seed localStorage with 100 existing entries
        const existing = Array.from({ length: 100 }, (_, i) => ({ action: `action-${i}` }));
        (localStorageMock.getItem as any).mockReturnValue(JSON.stringify(existing));

        await recordAction('New Entry', 'details', mockUser);

        const stored = JSON.parse((localStorageMock.setItem as any).mock.calls[0][1]);
        expect(stored.length).toBe(100);
        expect(stored[0].action).toBe('New Entry');
    });
});
