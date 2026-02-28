import { supabase } from '../utils/supabase';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';
import { ApiKey } from '../types';

interface DbApiKey {
    id: string;
    organization_id: string;
    name: string;
    key_hash: string;
    key_prefix: string;
    created_by?: string;
    created_at: string;
    last_used_at?: string;
    revoked_at?: string;
}

class ApiKeyService {
    // Generate a cryptographically secure API key
    generateKey(): { key: string; prefix: string; hash: string } {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        const key = 'vox_' + Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
        const prefix = key.substring(0, 12); // vox_xxxxxxxx

        // Hash the key for storage (in production, use bcrypt or similar)
        const hash = this.hashKey(key);

        return { key, prefix, hash };
    }

    private hashKey(key: string): string {
        // Simple hash for demo - in production use bcrypt
        let hash = 0;
        for (let i = 0; i < key.length; i++) {
            const char = key.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString(16);
    }

    async createApiKey(orgId: string, name: string, userId?: string): Promise<{ key: string; data: ApiKey }> {
        const { key, prefix, hash } = this.generateKey();

        const { data, error } = await supabase
            .from('api_keys')
            .insert([{
                organization_id: orgId,
                name,
                key_hash: hash,
                key_prefix: prefix,
                created_by: userId
            }])
            .select()
            .single();

        if (error) throw new DatabaseError('Failed to create API key', ErrorCode.DATABASE_ERROR, error);

        log.info('API Key created', { prefix, name });
        return {
            key,
            data: {
                id: data.id,
                name: data.name,
                prefix: data.key_prefix,
                created: data.created_at,
                status: data.revoked_at ? 'Revoked' : 'Active',
                lastUsed: data.last_used_at || 'Never'
            }
        };
    }

    async listApiKeys(orgId: string): Promise<ApiKey[]> {
        const { data, error } = await supabase
            .from('api_keys')
            .select('*')
            .eq('organization_id', orgId)
            .order('created_at', { ascending: false });

        if (error) throw new DatabaseError('Failed to fetch API keys', ErrorCode.DATABASE_ERROR, error);
        return (data as DbApiKey[]).map(k => ({
            id: k.id,
            name: k.name,
            prefix: k.key_prefix,
            created: k.created_at,
            status: k.revoked_at ? 'Revoked' : 'Active',
            lastUsed: k.last_used_at || 'Never'
        }));
    }

    async revokeApiKey(keyId: string): Promise<void> {
        const { error } = await supabase
            .from('api_keys')
            .update({ revoked_at: new Date().toISOString() })
            .eq('id', keyId);

        if (error) throw new DatabaseError('Failed to revoke API key', ErrorCode.DATABASE_ERROR, error);
        log.warn('API Key revoked', { keyId });
    }

    async validateApiKey(key: string): Promise<ApiKey | null> {
        const hash = this.hashKey(key);

        const { data, error } = await supabase
            .from('api_keys')
            .select('*')
            .eq('key_hash', hash)
            .is('revoked_at', null)
            .single();

        if (error || !data) return null;

        // Update last_used_at
        await supabase
            .from('api_keys')
            .update({ last_used_at: new Date().toISOString() })
            .eq('id', (data as DbApiKey).id);

        const k = data as DbApiKey;
        return {
            id: k.id,
            name: k.name,
            prefix: k.key_prefix,
            created: k.created_at,
            status: 'Active',
            lastUsed: new Date().toISOString()
        };
    }
}

export const apiKeyService = new ApiKeyService();
