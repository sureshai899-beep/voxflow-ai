import dotenv from 'dotenv';
import path from 'path';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const SUPABASE_URL = process.env.SUPABASE_URL || '';
export const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const createMockSupabaseClient = () => ({
    from: () => ({
        select: () => ({
            eq: () => ({
                single: () => Promise.resolve({ data: null, error: null }),
                order: () => ({ range: () => Promise.resolve({ data: [], error: null, count: 0 }) })
            }),
            order: () => ({ range: () => Promise.resolve({ data: [], error: null, count: 0 }) })
        }),
        upsert: () => ({ select: () => ({ single: () => Promise.resolve({ data: {}, error: null }) }) }),
        insert: () => ({ select: () => ({ single: () => Promise.resolve({ data: {}, error: null }) }) }),
        delete: () => ({ eq: () => Promise.resolve({ error: null }) }),
        update: () => ({ eq: () => Promise.resolve({ error: null }) })
    }),
    storage: {
        from: () => ({
            upload: () => Promise.resolve({ data: { path: 'mock' }, error: null }),
            getPublicUrl: () => ({ data: { publicUrl: 'mock-url' } })
        })
    }
});

let client: any;
if (!SUPABASE_URL || SUPABASE_URL === '' || SUPABASE_URL.includes('your-project')) {
    console.warn('Neural-Config: Relational bridge operating in Neural Ledger Simulation Mode.');
    client = createMockSupabaseClient();
} else {
    client = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
}

export const supabase = client;

export const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';
export const JWT_SECRET = process.env.JWT_SECRET || 'voxflow_neural_master_key_2026';
export const PORT = process.env.PORT || 3001;
export const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || 'AC_mock';
export const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || 'mock';
export const TWILIO_WHATSAPP_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';
export const GOOGLE_SHEETS_FAQ_ID = process.env.GOOGLE_SHEETS_FAQ_ID;
export const HANDOFF_CONFIDENCE_THRESHOLD = parseFloat(process.env.HANDOFF_CONFIDENCE_THRESHOLD || '0.6');
export const CONFIDENCE_WINDOW_SIZE = parseInt(process.env.CONFIDENCE_WINDOW_SIZE || '5', 10);
export const CONFIDENCE_TREND_THRESHOLD = parseFloat(process.env.CONFIDENCE_TREND_THRESHOLD || '0.4');

export const validateConfig = () => {
    const required = [
        'SUPABASE_URL',
        'SUPABASE_SERVICE_ROLE_KEY',
    ];

    const missing = required.filter(key => !process.env[key]);

    if (missing.length > 0) {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    if (!process.env.DEEPGRAM_API_KEY) {
        console.warn('Neural-Warning: DEEPGRAM_API_KEY missing. Voice streaming will fail.');
    }
};
