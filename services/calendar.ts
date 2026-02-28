// Google Calendar OAuth Service
// This provides a basic OAuth flow for Google Calendar integration

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const GOOGLE_REDIRECT_URI = `${window.location.origin}/app/calendar/callback`;
const SCOPES = 'https://www.googleapis.com/auth/calendar.events';

class CalendarService {
    // Initiate OAuth flow
    initiateGoogleOAuth() {
        if (!GOOGLE_CLIENT_ID) {
            console.error('Google Client ID not configured');
            return;
        }

        const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
        authUrl.searchParams.append('client_id', GOOGLE_CLIENT_ID);
        authUrl.searchParams.append('redirect_uri', GOOGLE_REDIRECT_URI);
        authUrl.searchParams.append('response_type', 'token');
        authUrl.searchParams.append('scope', SCOPES);
        authUrl.searchParams.append('include_granted_scopes', 'true');
        authUrl.searchParams.append('state', 'calendar_oauth');

        window.location.href = authUrl.toString();
    }

    // Extract access token from URL hash (after redirect)
    extractTokenFromHash(): string | null {
        const hash = window.location.hash;
        if (!hash) return null;

        const params = new URLSearchParams(hash.substring(1));
        const accessToken = params.get('access_token');

        if (accessToken) {
            // Store in localStorage (in production, use secure storage)
            localStorage.setItem('google_calendar_token', accessToken);
            // Clear hash from URL
            window.history.replaceState(null, '', window.location.pathname);
        }

        return accessToken;
    }

    // Get stored token
    getStoredToken(): string | null {
        return localStorage.getItem('google_calendar_token');
    }

    // Disconnect calendar
    disconnect() {
        localStorage.removeItem('google_calendar_token');
    }

    // Create calendar event
    async createEvent(eventDetails: {
        summary: string;
        start: string; // ISO format
        end: string;   // ISO format
        description?: string;
        attendees?: string[];
    }) {
        const token = this.getStoredToken();
        if (!token) throw new Error('Not authenticated with Google Calendar');

        const event = {
            summary: eventDetails.summary,
            description: eventDetails.description || '',
            start: { dateTime: eventDetails.start, timeZone: 'UTC' },
            end: { dateTime: eventDetails.end, timeZone: 'UTC' },
            attendees: eventDetails.attendees?.map(email => ({ email })) || []
        };

        const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(event)
        });

        if (!response.ok) {
            throw new Error('Failed to create calendar event');
        }

        return await response.json();
    }

    // Check if connected
    isConnected(): boolean {
        return !!this.getStoredToken();
    }
}

export const calendarService = new CalendarService();
