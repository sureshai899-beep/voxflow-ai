import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Stub environment before importing the service
vi.hoisted(() => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-client-id');
});

import { calendarService } from '../calendar';

describe('CalendarService', () => {
    const originalLocation = window.location;
    const originalHistory = window.history;

    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();

        // Mock window.location
        const location = {
            ...originalLocation,
            href: '',
            hash: '',
            pathname: '/'
        };
        Object.defineProperty(window, 'location', {
            configurable: true,
            enumerable: true,
            value: location
        });

        // Mock window.history.replaceState
        window.history.replaceState = vi.fn();

        // Mock fetch
        global.fetch = vi.fn();
    });

    afterEach(() => {
        Object.defineProperty(window, 'location', {
            configurable: true,
            enumerable: true,
            value: originalLocation
        });
        window.history.replaceState = originalHistory.replaceState;
    });

    describe('initiateGoogleOAuth', () => {
        it('redirects to Google OAuth URL', () => {
            calendarService.initiateGoogleOAuth();

            expect(window.location.href).toContain('accounts.google.com/o/oauth2/v2/auth');
            expect(window.location.href).toContain('client_id=test-client-id');
        });

        // Skip Client ID check as it's now stubbed at module level
    });

    describe('extractTokenFromHash', () => {
        it('extracts token and stores in localStorage', () => {
            (window.location as any).hash = '#access_token=test-token&state=calendar_oauth';

            const token = calendarService.extractTokenFromHash();

            expect(token).toBe('test-token');
            expect(localStorage.getItem('google_calendar_token')).toBe('test-token');
            expect(window.history.replaceState).toHaveBeenCalled();
        });

        it('returns null if no hash is present', () => {
            (window.location as any).hash = '';
            const token = calendarService.extractTokenFromHash();
            expect(token).toBeNull();
        });
    });

    describe('createEvent', () => {
        it('throws error if not connected', async () => {
            await expect(calendarService.createEvent({
                summary: 'Test',
                start: '2023-01-01T10:00:00Z',
                end: '2023-01-01T11:00:00Z'
            })).rejects.toThrow('Not authenticated with Google Calendar');
        });

        it('calls Google API on success', async () => {
            localStorage.setItem('google_calendar_token', 'valid-token');
            vi.mocked(fetch).mockResolvedValue({
                ok: true,
                json: () => Promise.resolve({ id: 'event-123' })
            } as any);

            const result = await calendarService.createEvent({
                summary: 'Test Meeting',
                start: '2023-01-01T10:00:00Z',
                end: '2023-01-01T11:00:00Z'
            });

            expect(fetch).toHaveBeenCalledWith(
                expect.stringContaining('googleapis.com/calendar/v3/calendars/primary/events'),
                expect.objectContaining({
                    method: 'POST',
                    headers: expect.objectContaining({
                        'Authorization': 'Bearer valid-token'
                    })
                })
            );
            expect(result.id).toBe('event-123');
        });
    });

    describe('isConnected', () => {
        it('returns true if token exists', () => {
            localStorage.setItem('google_calendar_token', 'token');
            expect(calendarService.isConnected()).toBe(true);
        });

        it('returns false if token missing', () => {
            expect(calendarService.isConnected()).toBe(false);
        });
    });
});
