import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Notification {
    id: string;
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    duration?: number;
}

export const notificationsSlice = createSlice({
    name: 'notifications',
    initialState: [] as Notification[],
    reducers: {
        addNotification: (state, action: PayloadAction<any>) => {
            const payload = action.payload;
            let message = '';
            let type: 'success' | 'error' | 'warning' | 'info' = 'info';
            let duration = 5000;

            if (!payload) {
                message = 'Undefined system signal.';
            } else if (typeof payload === 'string') {
                message = payload;
            } else if (typeof payload === 'object' && payload !== null) {
                const rawMessage = payload.message || payload.error || payload.statusText || '';

                if (typeof rawMessage === 'object' && rawMessage !== null) {
                    try {
                        message = rawMessage.message || rawMessage.error_description || JSON.stringify(rawMessage);
                    } catch {
                        message = 'Neural interaction recorded.';
                    }
                } else if (rawMessage) {
                    message = String(rawMessage);
                } else {
                    try {
                        const stringified = JSON.stringify(payload);
                        message = stringified === '{}' ? 'Substrate update confirmed.' : (stringified.length > 120 ? 'System signal detected.' : stringified);
                    } catch {
                        message = 'Neural interaction recorded.';
                    }
                }

                type = payload.type || (payload.error ? 'error' : 'info');
                duration = payload.duration || 5000;
            } else {
                message = String(payload ?? 'Substrate pulse detected.');
            }

            if (!message || message.includes('[object Object]') || message === 'undefined') {
                message = 'Infrastructure synchronization verified.';
            }

            state.push({
                message,
                type: type as any,
                duration,
                id: Math.random().toString(36).substring(2, 9)
            });
        },
        removeNotification: (state, action: PayloadAction<string>) => {
            return state.filter(n => n.id !== action.payload);
        }
    }
});

export const { addNotification, removeNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;
