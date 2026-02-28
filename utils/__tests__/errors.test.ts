import { describe, it, expect } from 'vitest';
import {
    ErrorCode,
    AppError,
    AIError,
    AuthError,
    DatabaseError,
    parseError,
} from '../../utils/errors';

// ── AppError ──────────────────────────────────────────────────────────────────
describe('AppError', () => {
    it('has correct name and message', () => {
        const err = new AppError('Something failed', ErrorCode.INTERNAL_ERROR);
        expect(err.name).toBe('AppError');
        expect(err.message).toBe('Something failed');
        expect(err.code).toBe(ErrorCode.INTERNAL_ERROR);
    });

    it('defaults to INTERNAL_ERROR code when none provided', () => {
        const err = new AppError('default code test');
        expect(err.code).toBe(ErrorCode.INTERNAL_ERROR);
    });

    it('stores optional details', () => {
        const details = { field: 'email', reason: 'invalid' };
        const err = new AppError('Validation error', ErrorCode.VALIDATION_FAILED, details);
        expect(err.details).toEqual(details);
    });

    it('is an instance of Error', () => {
        const err = new AppError('test');
        expect(err).toBeInstanceOf(Error);
    });
});

// ── AIError ───────────────────────────────────────────────────────────────────
describe('AIError', () => {
    it('has correct name and defaults to AI_SAFETY_BLOCK', () => {
        const err = new AIError('Blocked by AI safety layer');
        expect(err.name).toBe('AIError');
        expect(err.code).toBe(ErrorCode.AI_SAFETY_BLOCK);
        expect(err.message).toBe('Blocked by AI safety layer');
    });

    it('accepts custom code', () => {
        const err = new AIError('Quota exceeded', ErrorCode.AI_QUOTA_EXCEEDED);
        expect(err.code).toBe(ErrorCode.AI_QUOTA_EXCEEDED);
    });

    it('is an instance of AppError', () => {
        expect(new AIError('test')).toBeInstanceOf(AppError);
    });
});

// ── AuthError ─────────────────────────────────────────────────────────────────
describe('AuthError', () => {
    it('has correct name and defaults to UNAUTHORIZED', () => {
        const err = new AuthError('Session expired');
        expect(err.name).toBe('AuthError');
        expect(err.code).toBe(ErrorCode.UNAUTHORIZED);
        expect(err.message).toBe('Session expired');
    });

    it('accepts FORBIDDEN code', () => {
        const err = new AuthError('Access denied', ErrorCode.FORBIDDEN);
        expect(err.code).toBe(ErrorCode.FORBIDDEN);
    });

    it('is an instance of AppError', () => {
        expect(new AuthError('test')).toBeInstanceOf(AppError);
    });
});

// ── DatabaseError ─────────────────────────────────────────────────────────────
describe('DatabaseError', () => {
    it('has correct name and defaults to DATABASE_ERROR', () => {
        const err = new DatabaseError('Connection refused');
        expect(err.name).toBe('DatabaseError');
        expect(err.code).toBe(ErrorCode.DATABASE_ERROR);
    });

    it('stores Supabase error details', () => {
        const supaError = { code: '23505', message: 'duplicate key' };
        const err = new DatabaseError('Duplicate record', ErrorCode.DATABASE_ERROR, supaError);
        expect(err.details).toEqual(supaError);
    });
});

// ── parseError ────────────────────────────────────────────────────────────────
describe('parseError', () => {
    it('passes through AppError instances unchanged', () => {
        const original = new AuthError('auth failed', ErrorCode.UNAUTHORIZED);
        const result = parseError(original);
        expect(result.message).toBe('auth failed');
        expect(result.code).toBe(ErrorCode.UNAUTHORIZED);
    });

    it('maps Supabase 42501 to FORBIDDEN', () => {
        const result = parseError({ code: '42501', message: 'denied' });
        expect(result.code).toBe(ErrorCode.FORBIDDEN);
        expect(result.message).toBe('Permission denied by security policy.');
    });

    it('maps Supabase 23505 to VALIDATION_FAILED', () => {
        const result = parseError({ code: '23505', message: 'dup' });
        expect(result.code).toBe(ErrorCode.VALIDATION_FAILED);
        expect(result.message).toBe('A record with this identifier already exists.');
    });

    it('maps HTTP 429 status to AI_QUOTA_EXCEEDED', () => {
        const result = parseError({ status: 429, message: 'too many requests' });
        expect(result.code).toBe(ErrorCode.AI_QUOTA_EXCEEDED);
        expect(result.message).toBe('Rate limit exceeded. Cooling down...');
    });

    it('returns INTERNAL_ERROR for unknown errors', () => {
        const result = parseError({ message: 'Something random broke' });
        expect(result.code).toBe(ErrorCode.INTERNAL_ERROR);
        expect(result.message).toBe('Something random broke');
    });

    it('uses default message for errors without message property', () => {
        const result = parseError({});
        expect(result.code).toBe(ErrorCode.INTERNAL_ERROR);
        expect(result.message).toBe('An unexpected neural disruption occurred.');
    });

    it('handles null/undefined gracefully', () => {
        const result = parseError(null);
        expect(result.code).toBe(ErrorCode.INTERNAL_ERROR);
    });
});

// ── ErrorCode enum ────────────────────────────────────────────────────────────
describe('ErrorCode enum', () => {
    it('has all expected error codes', () => {
        expect(ErrorCode.UNAUTHORIZED).toBe('UNAUTHORIZED');
        expect(ErrorCode.FORBIDDEN).toBe('FORBIDDEN');
        expect(ErrorCode.NOT_FOUND).toBe('NOT_FOUND');
        expect(ErrorCode.VALIDATION_FAILED).toBe('VALIDATION_FAILED');
        expect(ErrorCode.AI_SAFETY_BLOCK).toBe('AI_SAFETY_BLOCK');
        expect(ErrorCode.AI_QUOTA_EXCEEDED).toBe('AI_QUOTA_EXCEEDED');
        expect(ErrorCode.NETWORK_DISRUPTION).toBe('NETWORK_DISRUPTION');
        expect(ErrorCode.PAYMENT_FAILED).toBe('PAYMENT_FAILED');
        expect(ErrorCode.DATABASE_ERROR).toBe('DATABASE_ERROR');
        expect(ErrorCode.INTERNAL_ERROR).toBe('INTERNAL_ERROR');
    });
});
