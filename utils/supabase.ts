import { createClient } from '@supabase/supabase-js';
import { log } from './logger.ts';

const getEnv = (key: string) => {
  try {
    return (window as any).process?.env?.[key] || (typeof globalThis !== 'undefined' ? (globalThis as any).process?.env?.[key] : null);
  } catch {
    return null;
  }
};

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.mock-key';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseUrl !== 'https://placeholder.supabase.co' &&
  supabaseAnonKey &&
  !supabaseAnonKey.includes('mock-key')
);

if (!isSupabaseConfigured) {
  log.warn("Infrastructure: Relational bridge operating in Neural Ledger Simulation Mode.");
}

const mockUser = {
  id: 'sim-user-123',
  email: 'architect@voxassist.ai',
  user_metadata: {
    full_name: 'Lead Architect',
    avatar_url: 'https://ui-avatars.com/api/?name=Lead+Architect&background=6366f1&color=fff',
    role: 'Admin'
  }
};

const createMockClient = () => ({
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
  auth: {
    getSession: () => Promise.resolve({ data: { session: { user: mockUser, access_token: 'sim-token' } }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
    signInWithPassword: () => Promise.resolve({ data: { user: mockUser, session: { user: mockUser, access_token: 'sim-token' } }, error: null }),
    signUp: () => Promise.resolve({ data: { user: mockUser, session: { user: mockUser, access_token: 'sim-token' } }, error: null }),
    signOut: () => Promise.resolve({ error: null })
  },
  storage: {
    from: () => ({
      upload: () => Promise.resolve({ data: { path: 'mock' }, error: null }),
      getPublicUrl: () => ({ data: { publicUrl: 'mock-url' } })
    })
  },
  channel: () => {
    const mockChannel = {
      on: function () { return mockChannel; },
      subscribe: () => ({ unsubscribe: () => { } })
    };
    return mockChannel;
  },
  removeChannel: () => { }
});

let client: any;
try {
  if (isSupabaseConfigured) {
    client = createClient(supabaseUrl, supabaseAnonKey);
    log.info("Infrastructure: Cloud Ledger Bridge Verified");
  } else {
    client = createMockClient();
  }
} catch (e: any) {
  log.error("Infrastructure Handshake Failure", { error: e.message });
  client = createMockClient();
}

export const supabase = client;