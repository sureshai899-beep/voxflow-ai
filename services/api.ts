import { supabase } from '../utils/supabase';
import { Lead, Ticket, CallLog, Integration, User, RoleDef, Plan, ApiKey } from '../types';
import { AppError, ErrorCode, DatabaseError, AIError } from '../utils/errors';
import { log } from '../utils/logger';
import { telemetryService } from '../utils/telemetry';
import {
  LeadSchema, TicketSchema, OrgSettingsSchema,
  ApiKeySchema, IntegrationSchema
} from '../utils/validation';

export interface Report {
  id: string;
  name: string;
  date: string;
  type: string;
  status: 'Completed' | 'In Progress' | 'Failed';
}

/**
 * DataService provides a strongly-typed, centralized abstraction layer
 * over the Supabase backend. All methods communicate directly with the
 * PostgreSQL database via Supabase REST and throw structured AppErrors
 * on failure.
 */
class DataService {

  // ---------------------------------------------------------------------------
  // Reports
  // ---------------------------------------------------------------------------

  /**
   * Fetches paginated reports for a given organization.
   * @param orgId - The organization's UUID.
   * @returns An array of Report records sorted by creation date descending.
   */
  async getReports(orgId: string): Promise<Report[]> {
    const projection = 'id, name, created_at, type, status';
    const { data, error } = await supabase
      .from('reports')
      .select(projection)
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false });

    if (error) throw new DatabaseError("Failed to fetch reports", ErrorCode.DATABASE_ERROR, error);

    return (data as any[]).map(r => ({
      id: r.id,
      name: r.name,
      date: new Date(r.created_at).toLocaleDateString(),
      type: r.type,
      status: r.status
    }));
  }

  /**
   * Generates and persists a new report entry for the organization.
   * @param orgId - The organization's UUID.
   * @param config - Report configuration object including `type`.
   * @returns The newly created Report record.
   */
  async generateReport(orgId: string, config: any): Promise<Report> {
    log.info('Generating Report', { orgId, config });

    const { data, error } = await supabase
      .from('reports')
      .insert([{
        organization_id: orgId,
        name: `${config.type} Intelligence - ${new Date().toLocaleDateString()}`,
        type: config.type,
        status: 'Completed',
        parameters: config
      }])
      .select()
      .single();

    if (error) throw new DatabaseError("Failed to generate report", ErrorCode.DATABASE_ERROR, error);

    return {
      id: data.id,
      name: data.name,
      date: new Date(data.created_at).toLocaleDateString(),
      type: data.type,
      status: data.status
    };
  }

  // ---------------------------------------------------------------------------
  // Quota & Usage
  // ---------------------------------------------------------------------------

  /**
   * Increments the API call quota count for an organization by one unit.
   * Throws `AIError` if the quota limit has already been reached.
   * @param orgId - The organization's UUID.
   * @param currentUsage - The caller's known current usage value.
   * @param limit - The organization's configured call limit.
   */
  async consumeQuotaUnit(orgId: string, currentUsage: number, limit: number) {
    log.info("API: Consuming Neural Unit", { orgId, currentUsage, limit });

    if (currentUsage >= limit) {
      throw new AIError("Neural capacity exhausted. Access denied.", ErrorCode.AI_QUOTA_EXCEEDED);
    }

    const { data, error } = await supabase
      .from('org_usage')
      .upsert({ organization_id: orgId, calls_count: currentUsage + 1 })
      .select('calls_count')
      .single();

    if (error) throw new DatabaseError("Quota consumption failure.", ErrorCode.DATABASE_ERROR, error);
    return { success: true, newUsage: data.calls_count };
  }

  /**
   * Syncs a known call count directly to the org_usage table (used for reconciliation).
   * @param orgId - The organization's UUID.
   * @param currentCalls - The authoritative call count to store.
   */
  async syncUsage(orgId: string, currentCalls: number) {
    log.info("API: Synchronizing Neural Quota", { orgId, currentCalls });
    const { error } = await supabase.from('org_usage').upsert({ organization_id: orgId, calls_count: currentCalls });
    if (error) throw new DatabaseError("Quota sync failure.", ErrorCode.DATABASE_ERROR, error);
    return { success: true };
  }

  /**
   * Validates whether the organization is within its quota limit.
   * @param orgId - The organization's UUID.
   * @param limit - The configured call limit.
   * @returns `true` if within quota.
   * @throws AIError if quota is exceeded.
   */
  async checkQuota(orgId: string, limit: number): Promise<boolean> {
    const { data } = await supabase.from('org_usage').select('calls_count').eq('organization_id', orgId).single();
    const current = data?.calls_count || 0;

    if (current >= limit) {
      log.fatal("API: Quota Threshold Breached", { orgId, current, limit });
      throw new AIError("Neural capacity exhausted. Subscription upgrade required.", ErrorCode.AI_QUOTA_EXCEEDED);
    }
    return true;
  }

  // ---------------------------------------------------------------------------
  // File Storage
  // ---------------------------------------------------------------------------

  /**
   * Uploads a file to the `knowledge_archives` Supabase storage bucket.
   * @param file - The File object to be uploaded.
   * @param path - The storage path prefix (e.g. 'branding', 'documents').
   * @returns The publicly accessible URL of the uploaded file.
   */
  async uploadFile(file: File, path: string): Promise<string> {
    const { data, error } = await supabase.storage
      .from('knowledge_archives')
      .upload(`${path}/${Date.now()}-${file.name}`, file);

    if (error) throw new DatabaseError("Binary ingestion failure.", ErrorCode.DATABASE_ERROR, error);

    const { data: { publicUrl } } = supabase.storage
      .from('knowledge_archives')
      .getPublicUrl(data.path);

    return publicUrl;
  }

  // ---------------------------------------------------------------------------
  // Leads
  // ---------------------------------------------------------------------------

  /**
   * Fetches a paginated list of leads for an organization.
   * @param orgId - The organization's UUID.
   * @param page - Zero-based page index (default 0).
   * @param pageSize - Number of records per page (default 20).
   */
  async getLeads(orgId: string, page = 0, pageSize = 20): Promise<{ data: Lead[], count: number }> {
    const from = page * pageSize;
    const to = from + pageSize - 1;
    const projection = 'id, name, email, phone, status, source, score, created_at, last_contact';

    const { data, error, count } = await supabase
      .from('leads')
      .select(projection, { count: 'exact' })
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new DatabaseError('Failed to fetch leads', ErrorCode.DATABASE_ERROR, error);
    return { data: data as Lead[], count: count || 0 };
  }

  /**
   * Creates a new lead record after validating the payload via Zod schema.
   * @param orgId - The organization's UUID.
   * @param lead - Partial Lead object to be validated and inserted.
   */
  async createLead(orgId: string, lead: Partial<Lead>): Promise<Lead> {
    const validated = LeadSchema.parse(lead);
    const { data, error } = await supabase
      .from('leads')
      .insert([{ ...validated, organization_id: orgId }])
      .select()
      .single();

    if (error) throw new DatabaseError('Failed to create lead', ErrorCode.DATABASE_ERROR, error);
    telemetryService.emit('CRM', `Lead created: ${data.name}`, 'Success');
    return data;
  }

  /**
   * Permanently deletes a lead record by its UUID.
   * @param id - The lead UUID to remove.
   */
  async removeLead(id: string): Promise<string> {
    const { error } = await supabase.from('leads').delete().eq('id', id);
    if (error) throw new DatabaseError('Failed to delete lead', ErrorCode.DATABASE_ERROR, error);
    telemetryService.emit('CRM', `Lead deleted: ${id}`, 'Warning');
    return id;
  }

  // ---------------------------------------------------------------------------
  // Tickets
  // ---------------------------------------------------------------------------

  /**
   * Fetches all support tickets for an organization, ordered by creation date.
   * @param orgId - The organization's UUID.
   */
  async getTickets(orgId: string): Promise<{ data: Ticket[], count: number }> {
    const projection = 'id, title, status, priority, category, created_at, organization_id';
    const { data, error, count } = await supabase
      .from('tickets')
      .select(projection, { count: 'exact' })
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false });

    if (error) throw new DatabaseError('Failed to fetch tickets', ErrorCode.DATABASE_ERROR, error);
    return { data: data as Ticket[], count: count || 0 };
  }

  /**
   * Creates a new support ticket.
   * @param orgId - The organization's UUID.
   * @param ticket - Partial Ticket object to validate and insert.
   */
  async createTicket(orgId: string, ticket: Partial<Ticket>): Promise<Ticket> {
    const validated = TicketSchema.parse(ticket);
    const { data, error } = await supabase
      .from('tickets')
      .insert([{ ...validated, organization_id: orgId }])
      .select()
      .single();

    if (error) throw new DatabaseError('Failed to create ticket', ErrorCode.DATABASE_ERROR, error);
    telemetryService.emit('Support', `Ticket created: ${data.title}`, 'Info');
    return data;
  }

  // ---------------------------------------------------------------------------
  // Call History
  // ---------------------------------------------------------------------------

  /**
   * Retrieves a paginated list of call logs for an organization.
   * @param orgId - The organization's UUID.
   * @param page - Zero-based page index (default 0).
   * @param pageSize - Number of records per page (default 20).
   */
  async getCalls(orgId: string, page = 0, pageSize = 20): Promise<{ data: CallLog[], count: number }> {
    const from = page * pageSize;
    const to = from + pageSize - 1;
    const projection = 'id, session_id, phone_number, direction, status, duration, created_at, tags, intent_label, confidence_score, recording_url';

    const { data, error, count } = await supabase
      .from('calls')
      .select(projection, { count: 'exact' })
      .eq('organization_id', orgId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new DatabaseError('Failed to fetch call history', ErrorCode.DATABASE_ERROR, error);
    return { data: data as CallLog[], count: count || 0 };
  }

  /**
   * Updates the tags array on a specific call log record.
   * @param id - The call log UUID.
   * @param tags - New array of string tags to persist.
   */
  async updateCallTags(id: string, tags: string[]): Promise<{ id: string, tags: string[] }> {
    const { error } = await supabase.from('calls').update({ tags }).eq('id', id);
    if (error) throw new DatabaseError('Failed to update call tags', ErrorCode.DATABASE_ERROR, error);
    return { id, tags };
  }

  // ---------------------------------------------------------------------------
  // Org Settings
  // ---------------------------------------------------------------------------

  /**
   * Retrieves the organization's settings record.
   * @param orgId - The organization's UUID (used as the settings row ID).
   */
  async getOrgSettings(orgId: string) {
    const projection = 'id, name, domain, industry, timezone, support_email, ai_concurrency_limit, branding';
    const { data, error } = await supabase.from('org_settings').select(projection).eq('id', orgId).single();
    if (error && error.code !== 'PGRST116') throw new DatabaseError('Failed to fetch org settings', ErrorCode.DATABASE_ERROR, error);
    return data;
  }

  /**
   * Upserts the organization's settings in the database.
   * @param orgId - The organization's UUID.
   * @param settings - Settings object to validate and persist.
   */
  async saveOrgSettings(orgId: string, settings: any) {
    const validated = OrgSettingsSchema.parse(settings);
    const { data, error } = await supabase.from('org_settings').upsert({ ...validated, id: orgId }).select().single();
    if (error) throw new DatabaseError('Failed to save org settings', ErrorCode.DATABASE_ERROR, error);
    return data;
  }

  // ---------------------------------------------------------------------------
  // API Keys
  // ---------------------------------------------------------------------------

  /**
   * Permanently deletes an API key record.
   * @param id - The API key UUID.
   */
  async removeApiKey(id: string): Promise<string> {
    const { error } = await supabase.from('api_keys').delete().eq('id', id);
    if (error) throw new DatabaseError('Failed to remove API key', ErrorCode.DATABASE_ERROR, error);
    return id;
  }

  // ---------------------------------------------------------------------------
  // Scripts
  // ---------------------------------------------------------------------------

  /**
   * Retrieves all call scripts for an organization.
   * @param orgId - The organization's UUID.
   */
  async getScripts(orgId: string): Promise<any[]> {
    const { data, error } = await supabase.from('scripts').select('*').eq('organization_id', orgId);
    if (error) throw new DatabaseError('Failed to fetch scripts', ErrorCode.DATABASE_ERROR, error);
    return data || [];
  }

  /**
   * Upserts a call script.
   * @param orgId - The organization's UUID.
   * @param script - The script object to persist.
   */
  async saveScript(orgId: string, script: any): Promise<any> {
    const { data, error } = await supabase.from('scripts').upsert({ ...script, organization_id: orgId }).select().single();
    if (error) throw new DatabaseError('Failed to save script', ErrorCode.DATABASE_ERROR, error);
    return data;
  }

  // ---------------------------------------------------------------------------
  // Agent Configuration
  // ---------------------------------------------------------------------------

  /**
   * Retrieves the AI agent's voice and behavior config for an organization.
   * @param orgId - The organization's UUID.
   */
  async getAgentConfig(orgId: string) {
    const { data, error } = await supabase.from('agent_config').select('*').eq('organization_id', orgId).single();
    if (error && error.code !== 'PGRST116') throw new DatabaseError('Failed to fetch agent config', ErrorCode.DATABASE_ERROR, error);
    return data || { tone: 'Friendly', voiceName: 'Aria', pitch: 1.0, speed: 1.1 };
  }

  /**
   * Upserts the AI agent's configuration.
   * @param orgId - The organization's UUID.
   * @param config - Agent configuration object.
   */
  async saveAgentConfig(orgId: string, config: any) {
    const { data, error } = await supabase.from('agent_config').upsert({ ...config, organization_id: orgId }).select().single();
    if (error) throw new DatabaseError('Failed to save agent config', ErrorCode.DATABASE_ERROR, error);
    return data;
  }

  // ---------------------------------------------------------------------------
  // Integrations
  // ---------------------------------------------------------------------------

  /**
   * Fetches all integration records for an organization.
   * @param orgId - The organization's UUID.
   */
  async getIntegrations(orgId: string): Promise<Integration[]> {
    const { data, error } = await supabase.from('integrations').select('*').eq('organization_id', orgId);
    if (error) throw new DatabaseError('Failed to fetch integrations', ErrorCode.DATABASE_ERROR, error);
    return data as Integration[] || [];
  }

  /**
   * Updates the connection status of a specific integration.
   * @param id - The integration UUID.
   * @param status - The new status string.
   */
  async updateIntegrationStatus(id: string, status: string): Promise<{ id: string, status: string }> {
    const { error } = await supabase.from('integrations').update({ status }).eq('id', id);
    if (error) throw new DatabaseError('Failed to update integration status', ErrorCode.DATABASE_ERROR, error);
    return { id, status };
  }

  // ---------------------------------------------------------------------------
  // Knowledge Base
  // ---------------------------------------------------------------------------

  /**
   * Retrieves all knowledge base documents for an organization.
   * @param orgId - The organization's UUID.
   */
  async getKnowledgeSources(orgId: string): Promise<any[]> {
    const { data, error } = await supabase.from('knowledge_sources').select('*').eq('organization_id', orgId);
    if (error) throw new DatabaseError('Failed to fetch knowledge sources', ErrorCode.DATABASE_ERROR, error);
    return data || [];
  }

  /**
   * Adds a new knowledge source document for an organization.
   * @param orgId - The organization's UUID.
   * @param source - The knowledge source object to insert.
   */
  async addKnowledgeSource(orgId: string, source: any): Promise<any> {
    const { data, error } = await supabase.from('knowledge_sources').insert([{ ...source, organization_id: orgId }]).select().single();
    if (error) throw new DatabaseError('Failed to add knowledge source', ErrorCode.DATABASE_ERROR, error);
    return data;
  }

  /**
   * Permanently deletes a knowledge source document.
   * @param id - The knowledge source UUID.
   */
  async removeKnowledgeSource(id: string): Promise<string> {
    const { error } = await supabase.from('knowledge_sources').delete().eq('id', id);
    if (error) throw new DatabaseError('Failed to remove knowledge source', ErrorCode.DATABASE_ERROR, error);
    return id;
  }

  // ---------------------------------------------------------------------------
  // Team / Users
  // ---------------------------------------------------------------------------

  /**
   * Retrieves all users belonging to an organization.
   * @param orgId - The organization's UUID.
   */
  async getUsers(orgId: string): Promise<User[]> {
    const projection = 'id, full_name, email, role, status, avatar_url, last_login';
    const { data, error } = await supabase.from('users').select(projection).eq('organization_id', orgId);
    if (error) throw new DatabaseError('Failed to fetch users', ErrorCode.DATABASE_ERROR, error);
    return data as any as User[];
  }

  /**
   * Provisions a new user account under an organization.
   * @param orgId - The organization's UUID.
   * @param user - User object to insert.
   */
  async provisionUser(orgId: string, user: any): Promise<any> {
    const { data, error } = await supabase.from('users').insert([{ ...user, organization_id: orgId }]).select().single();
    if (error) throw new DatabaseError('Failed to provision user', ErrorCode.DATABASE_ERROR, error);
    return data;
  }

  /**
   * Permanently deletes a user record.
   * @param id - The user UUID.
   */
  async removeUser(id: string): Promise<string> {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) throw new DatabaseError('Failed to remove user', ErrorCode.DATABASE_ERROR, error);
    return id;
  }

  /**
   * Updates the status of a user profile (e.g., 'Active', 'Suspended').
   * @param id - The user UUID.
   * @param status - The new status string.
   */
  async updateProfileStatus(id: string, status: string): Promise<{ id: string, status: string }> {
    const { error } = await supabase.from('users').update({ status }).eq('id', id);
    if (error) throw new DatabaseError('Failed to update profile status', ErrorCode.DATABASE_ERROR, error);
    return { id, status };
  }

  // ---------------------------------------------------------------------------
  // Roles & Permissions
  // ---------------------------------------------------------------------------

  /**
   * Retrieves all role definitions for an organization.
   * @param orgId - The organization's UUID.
   */
  async getRoles(orgId: string): Promise<RoleDef[]> {
    const { data, error } = await supabase.from('roles').select('*').eq('organization_id', orgId);
    if (error) throw new DatabaseError('Failed to fetch roles', ErrorCode.DATABASE_ERROR, error);
    return data as RoleDef[] || [];
  }

  /**
   * Upserts a role definition for an organization.
   * @param orgId - The organization's UUID.
   * @param role - The RoleDef object to persist.
   */
  async persistRole(orgId: string, role: RoleDef): Promise<RoleDef> {
    const { data, error } = await supabase.from('roles').upsert({ ...role, organization_id: orgId }).select().single();
    if (error) throw new DatabaseError('Failed to persist role', ErrorCode.DATABASE_ERROR, error);
    return data;
  }

  /**
   * Permanently deletes a role definition.
   * @param id - The role UUID.
   */
  async deleteRole(id: string): Promise<string> {
    const { error } = await supabase.from('roles').delete().eq('id', id);
    if (error) throw new DatabaseError('Failed to delete role', ErrorCode.DATABASE_ERROR, error);
    return id;
  }

  /**
   * Retrieves the global permission matrix (single row configuration).
   */
  async getPermissionMatrix(): Promise<any> {
    const { data, error } = await supabase.from('permission_matrix').select('*').single();
    if (error && error.code !== 'PGRST116') throw new DatabaseError('Failed to fetch permission matrix', ErrorCode.DATABASE_ERROR, error);
    return data || {};
  }

  /**
   * Upserts the global permission matrix configuration.
   * @param matrix - The permission matrix object.
   */
  async savePermissionMatrix(matrix: any): Promise<any> {
    const { error } = await supabase.from('permission_matrix').upsert(matrix);
    if (error) throw new DatabaseError('Failed to save permission matrix', ErrorCode.DATABASE_ERROR, error);
    return matrix;
  }

  // ---------------------------------------------------------------------------
  // Plans (Admin)
  // ---------------------------------------------------------------------------

  /**
   * Retrieves all subscription plans.
   */
  async getPlans(): Promise<Plan[]> {
    const { data, error } = await supabase.from('plans').select('*');
    if (error) throw new DatabaseError('Failed to fetch plans', ErrorCode.DATABASE_ERROR, error);
    return data as Plan[] || [];
  }

  /**
   * Upserts a subscription plan.
   * @param plan - The plan object to persist.
   */
  async persistPlan(plan: any): Promise<Plan> {
    const { data, error } = await supabase.from('plans').upsert(plan).select().single();
    if (error) throw new DatabaseError('Failed to persist plan', ErrorCode.DATABASE_ERROR, error);
    return data;
  }

  /**
   * Updates the active status of a subscription plan.
   * @param id - The plan numeric ID.
   * @param status - The new status string.
   */
  async updatePlanStatus(id: number, status: string): Promise<{ id: number, status: string }> {
    const { error } = await supabase.from('plans').update({ status }).eq('id', id);
    if (error) throw new DatabaseError('Failed to update plan status', ErrorCode.DATABASE_ERROR, error);
    return { id, status };
  }
}

export const apiService = new DataService();