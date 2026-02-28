import { describe, it, expect, vi, beforeEach } from 'vitest';
import { apiKeyService } from '../apikeys';
import { supabase } from '../../utils/supabase';
import { DatabaseError } from '../../utils/errors';

// Mock logger
vi.mock('../../utils/logger', () => ({
    log: {
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
    }
}));

// Mock Supabase
vi.mock('../../utils/supabase', () => ({
    supabase: {
        from: vi.fn(),
    }
}));

// Mock crypto.getRandomValues for consistency in testing
const mockGetRandomValues = vi.fn((arr: Uint8Array) => {
    for (let i = 0; i < arr.length; i++) arr[i] = i;
    return arr;
});
Object.defineProperty(global, 'crypto', {
    value: { getRandomValues: mockGetRandomValues }
});

describe('ApiKeyService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('generateKey', () => {
        it('generates a valid key, prefix and hash', () => {
            const result = apiKeyService.generateKey();
            expect(result.key).toContain('vox_');
            expect(result.prefix).toHaveLength(12);
            expect(result.hash).toBeDefined();
        });
    });

    describe('createApiKey', () => {
        it('successfully creates an API key', async () => {
            const mockDbKey = {
                id: 'key-123',
                organization_id: 'org-1',
                name: 'Test Key',
                key_hash: 'hash',
                key_prefix: 'vox_prefix',
                created_at: new Date().toISOString(),
                revoked_at: null,
                last_used_at: null
            };

            const mockSingle = vi.fn().mockResolvedValue({ data: mockDbKey, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });

            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            const result = await apiKeyService.createApiKey('org-1', 'Test Key', 'user-1');

            expect(result.key).toContain('vox_');
            expect(result.data.id).toBe('key-123');
            expect(result.data.status).toBe('Active');
            expect(supabase.from).toHaveBeenCalledWith('api_keys');
        });

        it('throws DatabaseError on supabase failure', async () => {
            const mockError = { message: 'Internal Server Error' };
            const mockSingle = vi.fn().mockResolvedValue({ data: null, error: mockError });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });
            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            await expect(apiKeyService.createApiKey('org-1', 'Name')).rejects.toThrow(DatabaseError);
        });
    });

    describe('listApiKeys', () => {
        it('returns a list of mapped API keys', async () => {
            const mockKeys = [
                { id: '1', name: 'K1', key_prefix: 'p1', created_at: '2023', revoked_at: null },
                { id: '2', name: 'K2', key_prefix: 'p2', created_at: '2023', revoked_at: '2024' }
            ];

            const mockOrder = vi.fn().mockResolvedValue({ data: mockKeys, error: null });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            const result = await apiKeyService.listApiKeys('org-1');

            expect(result).toHaveLength(2);
            expect(result[0].status).toBe('Active');
            expect(result[1].status).toBe('Revoked');
        });
    });

    describe('revokeApiKey', () => {
        it('successfully revokes a key', async () => {
            const mockEq = vi.fn().mockResolvedValue({ error: null });
            const mockUpdate = vi.fn().mockReturnValue({ eq: mockEq });
            vi.mocked(supabase.from).mockReturnValue({ update: mockUpdate } as any);

            await apiKeyService.revokeApiKey('key-id');
            expect(mockUpdate).toHaveBeenCalledWith(expect.objectContaining({ revoked_at: expect.any(String) }));
        });
    });

    describe('validateApiKey', () => {
        it('returns null if key hash does not match active revoked_at', async () => {
            const mockSingle = vi.fn().mockResolvedValue({ data: null, error: null });
            const mockIs = vi.fn().mockReturnValue({ single: mockSingle });
            const mockEq = vi.fn().mockReturnValue({ is: mockIs });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });
            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            const result = await apiKeyService.validateApiKey('invalid-key');
            expect(result).toBeNull();
        });

        it('validates and updates last_used_at on match', async () => {
            const mockDbKey = { id: 'k1', name: 'N', key_prefix: 'P', created_at: 'C' };
            const mockSingle = vi.fn().mockResolvedValue({ data: mockDbKey, error: null });
            const mockIs = vi.fn().mockReturnValue({ single: mockSingle });
            const mockEqSelect = vi.fn().mockReturnValue({ is: mockIs });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEqSelect });

            const mockEqUpdate = vi.fn().mockResolvedValue({ error: null });
            const mockUpdate = vi.fn().mockReturnValue({ eq: mockEqUpdate });

            vi.mocked(supabase.from).mockImplementation((table: string) => {
                if (table === 'api_keys') {
                    return { select: mockSelect, update: mockUpdate } as any;
                }
                return {} as any;
            });

            const result = await apiKeyService.validateApiKey('some-key');
            expect(result?.id).toBe('k1');
            expect(mockUpdate).toHaveBeenCalled();
        });
    });
});
