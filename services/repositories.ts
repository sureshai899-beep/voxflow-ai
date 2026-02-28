import { supabase, isSupabaseConfigured } from '../utils/supabase';
import { Lead, Ticket, User, RoleDef, ApiKey, Integration } from '../types';
import * as mock from '../utils/mockData';
import { DatabaseError, ErrorCode } from '../utils/errors';
import { log } from '../utils/logger';

/**
 * Base Repository (Abstraction)
 * Handles core network logic and error mapping.
 */
abstract class BaseRepository<T> {
  protected abstract tableName: string;

  protected async handleRequest<R>(
    request: Promise<{ data: R | null; error: any }>,
    mockFallback: R,
    opName: string
  ): Promise<R> {
    if (!isSupabaseConfigured) return mockFallback;
    try {
      const { data, error } = await request;
      if (error) throw error;
      return data as R;
    } catch (err: any) {
      log.error(`Repository: ${this.tableName}.${opName} failed`, { error: err.message });
      throw new DatabaseError(err.message, ErrorCode.DATABASE_ERROR);
    }
  }
}

export class LeadRepository extends BaseRepository<Lead> {
  protected tableName = 'leads';

  async getAll(orgId: string, page: number, size: number) {
    const from = page * size;
    const to = from + size - 1;

    try {
      const { data, error, count } = await supabase
        .from(this.tableName)
        .select('*', { count: 'exact' })
        .eq('organization_id', orgId)
        .range(from, to)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data: data as Lead[], count: count || 0 };
    } catch (err: any) {
      log.error(`Repository: ${this.tableName}.getAll failed`, { error: err.message });
      throw new DatabaseError(err.message, ErrorCode.DATABASE_ERROR);
    }
  }

  async create(orgId: string, lead: Partial<Lead>) {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .insert([{ ...lead, organization_id: orgId }])
        .select()
        .single();

      if (error) throw error;
      return data as Lead;
    } catch (err: any) {
      log.error(`Repository: ${this.tableName}.create failed`, { error: err.message });
      throw new DatabaseError(err.message, ErrorCode.DATABASE_ERROR);
    }
  }

  async delete(id: string) {
    try {
      const { error } = await supabase.from(this.tableName).delete().eq('id', id);
      if (error) throw error;
      return id;
    } catch (err: any) {
      log.error(`Repository: ${this.tableName}.delete failed`, { error: err.message });
      throw new DatabaseError(err.message, ErrorCode.DATABASE_ERROR);
    }
  }
}

export class TicketRepository extends BaseRepository<Ticket> {
  protected tableName = 'tickets';

  async getAll(orgId: string) {
    try {
      const { data, error, count } = await supabase
        .from(this.tableName)
        .select('*', { count: 'exact' })
        .eq('organization_id', orgId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data: data as Ticket[], count: count || 0 };
    } catch (err: any) {
      log.error(`Repository: ${this.tableName}.getAll failed`, { error: err.message });
      throw new DatabaseError(err.message, ErrorCode.DATABASE_ERROR);
    }
  }

  async create(orgId: string, ticket: Partial<Ticket>) {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .insert([{ ...ticket, organization_id: orgId }])
        .select()
        .single();

      if (error) throw error;
      return data as Ticket;
    } catch (err: any) {
      log.error(`Repository: ${this.tableName}.create failed`, { error: err.message });
      throw new DatabaseError(err.message, ErrorCode.DATABASE_ERROR);
    }
  }
}

export class TeamRepository extends BaseRepository<User> {
  protected tableName = 'users';

  async getAll(orgId: string) {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .select('*')
        .eq('organization_id', orgId);

      if (error) throw error;
      return data as any as User[];
    } catch (err: any) {
      log.error(`Repository: ${this.tableName}.getAll failed`, { error: err.message });
      throw new DatabaseError(err.message, ErrorCode.DATABASE_ERROR);
    }
  }

  async setStatus(id: string, status: string) {
    try {
      const { data, error } = await supabase
        .from(this.tableName)
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as any as User;
    } catch (err: any) {
      log.error(`Repository: ${this.tableName}.setStatus failed`, { error: err.message });
      throw new DatabaseError(err.message, ErrorCode.DATABASE_ERROR);
    }
  }
}

export const leadRepo = new LeadRepository();
export const ticketRepo = new TicketRepository();
export const teamRepo = new TeamRepository();