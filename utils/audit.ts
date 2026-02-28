
import { supabase } from './supabase.ts';
import { log } from './logger.ts';

/**
 * VoxAssist Audit Substrate
 * Records system-wide interactions for administrative review and SOC2 compliance.
 */
export const recordAction = async (action: string, details: string, user: any) => {
  if (!user || !user.organization_id) return;

  const logEntry = {
    organization_id: user.organization_id,
    user_id: user.id,
    action,
    details: {
      text: details,
      userName: user.name,
      userEmail: user.email,
      userAvatar: user.avatar,
      ip: 'Session Managed'
    }
  };

  log.info(`Audit Entry: ${action}`, logEntry);

  try {
    const { error } = await supabase.from('activity_logs').insert([logEntry]);
    if (error) throw error;
  } catch (e: any) {
    log.error('Audit Persistence Failed', { error: e.message });
    // Minimal fallback for volatile trace
    const legacyEntry = {
      user: user.name,
      email: user.email,
      avatar: user.avatar,
      action,
      details,
      ip: 'Volatile',
      timestamp: new Date().toLocaleString()
    };
    const localLogs = JSON.parse(localStorage.getItem('vox_audit_trail') || '[]');
    localStorage.setItem('vox_audit_trail', JSON.stringify([legacyEntry, ...localLogs].slice(0, 100)));
  }
};

export default recordAction;
