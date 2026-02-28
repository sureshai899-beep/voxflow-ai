import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authService } from '../auth';
import { supabase, isSupabaseConfigured } from '../../utils/supabase';
import { AuthError, ErrorCode } from '../../utils/errors';

// Mock logs to avoid cluttering test output
vi.mock('../../utils/logger', () => ({
    log: {
        info: vi.fn(),
        debug: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
    },
    default: {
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
        auth: {
            signInWithPassword: vi.fn(),
            signUp: vi.fn(),
            getSession: vi.fn(),
            onAuthStateChange: vi.fn(() => ({
                data: { subscription: { unsubscribe: vi.fn() } }
            })),
            signOut: vi.fn(),
        }
    }
}));

describe('AuthService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        mocks.isSupabaseConfigured = true;
    });

    describe('signIn', () => {
        it('operates in simulation mode when supabase is not configured', async () => {
            mocks.isSupabaseConfigured = false;

            // Note: We have to re-import or use a state that reflects this choice if AuthService checks it at runtime
            // In auth.ts, it checks isSupabaseConfigured directly from the import.
            // Since we mocked the module, we can control it.

            const credentials = { email: 'test@example.com', password: 'Password1' };
            const result = await authService.signIn(credentials);

            expect(result.user.email).toBe(credentials.email);
            expect(localStorage.getItem('voxassist_sim_session')).toBeTruthy();
            expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
        });

        it('calls supabase.auth.signInWithPassword when configured', async () => {
            mocks.isSupabaseConfigured = true;
            const mockResponse = { data: { user: { id: '123' }, session: { access_token: 'token' } }, error: null };
            vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue(mockResponse as any);

            const credentials = { email: 'test@example.com', password: 'Password1' };
            const result = await authService.signIn(credentials);

            expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith(credentials);
            expect(result).toEqual(mockResponse.data);
        });

        it('throws error when supabase returns an error', async () => {
            const mockError = { message: 'Invalid credentials', status: 400 };
            vi.mocked(supabase.auth.signInWithPassword).mockResolvedValue({ data: { user: null, session: null }, error: mockError } as any);

            await expect(authService.signIn({ email: 'x@y.com', password: 'p' })).rejects.toEqual(mockError);
        });
    });

    describe('signUp', () => {
        it('operates in simulation mode when not configured', async () => {
            mocks.isSupabaseConfigured = false;
            const data = { email: 'new@example.com', fullName: 'New User', password: 'Password1' };

            const result = await authService.signUp(data);

            expect(result.user.email).toBe(data.email);
            expect(result.user.user_metadata.full_name).toBe(data.fullName);
            expect(localStorage.getItem('voxassist_sim_session')).toBeTruthy();
        });

        it('calls supabase.auth.signUp when configured', async () => {
            mocks.isSupabaseConfigured = true;
            const mockResponse = { data: { user: { id: 'new-id' }, session: null }, error: null };
            vi.mocked(supabase.auth.signUp).mockResolvedValue(mockResponse as any);

            const data = { email: 'new@example.com', fullName: 'New User', password: 'Password1' };
            await authService.signUp(data);

            expect(supabase.auth.signUp).toHaveBeenCalledWith({
                email: data.email,
                password: data.password,
                options: {
                    data: {
                        full_name: data.fullName,
                        role: 'Agent'
                    }
                }
            });
        });
    });

    describe('getCurrentSession', () => {
        it('returns null if no simulation session exists in simulation mode', async () => {
            mocks.isSupabaseConfigured = false;
            const result = await authService.getCurrentSession();
            expect(result).toBeNull();
        });

        it('hydrates from simulation session if it exists', async () => {
            mocks.isSupabaseConfigured = false;
            const mockSim = {
                user: { id: 'sim-1', email: 'sim@test.com', user_metadata: { role: 'Admin' } },
                session: { access_token: 'abc' }
            };
            localStorage.setItem('voxassist_sim_session', JSON.stringify(mockSim));

            const result = await authService.getCurrentSession();
            expect(result?.user.email).toBe('sim@test.com');
            expect(result?.token).toBe('abc');
        });

        it('calls supabase.auth.getSession when configured', async () => {
            mocks.isSupabaseConfigured = true;
            const mockUser = { id: 'u1', email: 'u1@test.com', user_metadata: { role: 'Viewer' } };
            const mockSession = { user: mockUser, access_token: 'token123' };
            vi.mocked(supabase.auth.getSession).mockResolvedValue({
                data: { session: mockSession },
                error: null
            } as any);

            const result = await authService.getCurrentSession();
            expect(result?.user.id).toBe('u1');
            expect(result?.user.role).toBe('Viewer');
            expect(result?.token).toBe('token123');
        });

        it('throws AuthError on session hydration failure', async () => {
            mocks.isSupabaseConfigured = true;
            vi.mocked(supabase.auth.getSession).mockResolvedValue({
                data: { session: null },
                error: { message: 'Database down', status: 500 }
            } as any);

            await expect(authService.getCurrentSession()).rejects.toThrow(AuthError);
        });
    });

    describe('signOut', () => {
        it('removes simulation session in simulation mode', async () => {
            mocks.isSupabaseConfigured = false;
            localStorage.setItem('voxassist_sim_session', 'something');

            await authService.signOut();
            expect(localStorage.getItem('voxassist_sim_session')).toBeNull();
        });

        it('calls supabase.auth.signOut when configured', async () => {
            mocks.isSupabaseConfigured = true;
            vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: null });

            await authService.signOut();
            expect(supabase.auth.signOut).toHaveBeenCalled();
        });

        it('throws AuthError on signOut failure', async () => {
            mocks.isSupabaseConfigured = true;
            vi.mocked(supabase.auth.signOut).mockResolvedValue({ error: { message: 'Signout failed' } } as any);

            await expect(authService.signOut()).rejects.toThrow();
        });
    });

    describe('onAuthStateChange', () => {
        it('sets up a subscription', () => {
            const callback = vi.fn();
            authService.onAuthStateChange(callback);
            expect(supabase.auth.onAuthStateChange).toHaveBeenCalled();
        });
    });
});
