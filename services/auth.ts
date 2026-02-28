import { supabase, isSupabaseConfigured } from '../utils/supabase';
import { User, RoleType } from '../types';
import { AuthError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';

export interface AuthSessionResponse {
  user: User;
  token: string;
}

class AuthService {
  private mapUser(sbUser: any, session: any): AuthSessionResponse {
    if (!sbUser) throw new AuthError("Identity mapping failed: User missing", ErrorCode.UNAUTHORIZED);

    const userObj = {
      id: sbUser.id || 'sim-user-id',
      email: sbUser.email!,
      name: sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0] || 'Unknown User',
      avatar: sbUser.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${sbUser.email}&background=6366f1&color=fff`,
      role: (sbUser.user_metadata?.role as RoleType) || RoleType.Admin,
      status: 'Active' as const,
      permissions: ['*']
    };
    log.debug("Auth: Mapped user to local substrate", { role: userObj.role, email: userObj.email });
    return {
      user: userObj,
      token: session.access_token || 'sim-token'
    };
  }

  async signIn(credentials: any) {
    log.info("Auth: Login protocol initiated", { email: credentials.email });
    try {
      if (!isSupabaseConfigured) {
        // Simulation mode
        log.info("Auth: Infrastructure operating in Neural Ledger Simulation Mode.");
        const mockUser = { id: 'sim-1', email: credentials.email, user_metadata: { role: 'Admin' } };
        const session = { access_token: 'sim-token' };
        // Save to fake local session
        localStorage.setItem('voxassist_sim_session', JSON.stringify({ user: mockUser, session }));
        return { user: mockUser, session };
      }

      const { data, error } = await supabase.auth.signInWithPassword(credentials);
      if (error) throw error;

      log.info("Auth: Login successful", { userId: data.user?.id });
      return data;
    } catch (err: any) {
      log.error("Auth: Login failure", { email: credentials.email, error: err.message });
      throw err;
    }
  }

  async signUp(data: any) {
    log.info("Auth: Registration protocol initiated", { email: data.email });
    try {
      if (!isSupabaseConfigured) {
        const mockUser = { id: 'sim-1', email: data.email, user_metadata: { full_name: data.fullName, role: 'Admin' } };
        const session = { access_token: 'sim-token' };
        localStorage.setItem('voxassist_sim_session', JSON.stringify({ user: mockUser, session }));
        return { user: mockUser, session };
      }

      const { data: res, error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.fullName,
            role: 'Agent',
          }
        }
      });
      if (error) throw error;
      log.info("Auth: Registration successful", { userId: res.user?.id, sessionActive: !!res.session });
      return res;
    } catch (err: any) {
      log.error("Auth: Registration failure", { email: data.email, error: err.message });
      throw err;
    }
  }

  async getCurrentSession(): Promise<AuthSessionResponse | null> {
    log.debug("Auth: Hydrating session from local substrate");
    try {
      if (!isSupabaseConfigured) {
        const simSession = localStorage.getItem('voxassist_sim_session');
        if (simSession) {
          const { user, session } = JSON.parse(simSession);
          return this.mapUser(user, session);
        }
        return null;
      }

      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        if (error.status === 401) {
          log.warn("Auth: Session expired or invalid");
          throw new AuthError("Session expired. Re-authorization required.", ErrorCode.UNAUTHORIZED);
        }
        throw error;
      }
      if (!session) {
        log.debug("Auth: No active session found");
        return null;
      }
      log.info("Auth: Session verified", { email: session.user.email });
      return this.mapUser(session.user, session);
    } catch (err: any) {
      log.error("Auth: Session hydration failure", { error: err.message });
      if (err instanceof AuthError) throw err;
      throw new AuthError(err.message || "Identity handshake failed.", ErrorCode.UNAUTHORIZED);
    }
  }

  onAuthStateChange(callback: (data: AuthSessionResponse | null) => void) {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      log.info("Auth: Perimeter State Change", { event, userId: session?.user?.id });
      if (session && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
        callback(this.mapUser(session.user, session));
      } else if (event === 'SIGNED_OUT' || event === 'USER_DELETED') {
        callback(null);
      }
    });
    return subscription;
  }

  async signOut(): Promise<void> {
    log.info("Auth: Terminating authorized session");
    if (!isSupabaseConfigured) {
      localStorage.removeItem('voxassist_sim_session');
      return;
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      log.error("Auth: Termination protocol interrupted", { error: error.message });
      throw new AuthError("Termination sequence disrupted.", ErrorCode.INTERNAL_ERROR);
    }
    log.info("Auth: Session terminated successfully");
  }
}

export const authService = new AuthService();