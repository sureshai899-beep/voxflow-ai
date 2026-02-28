import { describe, it, expect } from 'vitest';
import {
    sanitizeInput,
    SignupSchema,
    LoginSchema,
    LeadSchema,
    TicketSchema,
    UserProvisionSchema,
    RoleSchema,
    ApiKeySchema,
    WebhookSchema,
    AgentConfigSchema,
    OrgSettingsSchema,
} from '../../utils/validation';

// ── sanitizeInput ─────────────────────────────────────────────────────────────
describe('sanitizeInput', () => {
    it('strips script tags from input', () => {
        const result = sanitizeInput('<script>alert("xss")</script>Hello');
        expect(result).toBe('Hello');
    });

    it('strips inline event handlers', () => {
        const result = sanitizeInput('text onclick="malicious()" more');
        expect(result).not.toContain('onclick');
    });

    it('strips javascript: pseudo-protocol', () => {
        const result = sanitizeInput('javascript:void(0)');
        expect(result).not.toContain('javascript:');
    });

    it('strips remaining HTML tags', () => {
        const result = sanitizeInput('<b>bold</b> text');
        expect(result).toBe('bold text');
    });

    it('trims whitespace from result', () => {
        expect(sanitizeInput('  hello  ')).toBe('hello');
    });

    it('returns non-string values unchanged', () => {
        expect(sanitizeInput(42 as any)).toBe(42);
    });

    it('returns empty string unchanged', () => {
        expect(sanitizeInput('')).toBe('');
    });
});

// ── SignupSchema ──────────────────────────────────────────────────────────────
describe('SignupSchema', () => {
    const valid = { fullName: 'Alice Smith', email: 'ALICE@EXAMPLE.COM', password: 'Password1' };

    it('accepts valid signup data', () => {
        expect(() => SignupSchema.parse(valid)).not.toThrow();
    });

    it('lowercases the email', () => {
        const result = SignupSchema.parse(valid);
        expect(result.email).toBe('alice@example.com');
    });

    it('rejects fullName shorter than 2 characters', () => {
        expect(() => SignupSchema.parse({ ...valid, fullName: 'A' })).toThrow();
    });

    it('rejects invalid email format', () => {
        expect(() => SignupSchema.parse({ ...valid, email: 'not-an-email' })).toThrow();
    });

    it('rejects password without uppercase letter', () => {
        expect(() => SignupSchema.parse({ ...valid, password: 'password1' })).toThrow();
    });

    it('rejects password without a number', () => {
        expect(() => SignupSchema.parse({ ...valid, password: 'PasswordNoNum' })).toThrow();
    });

    it('rejects password shorter than 8 characters', () => {
        expect(() => SignupSchema.parse({ ...valid, password: 'P1ss' })).toThrow();
    });
});

// ── LoginSchema ──────────────────────────────────────────────────────────────
describe('LoginSchema', () => {
    it('accepts valid login data', () => {
        expect(() => LoginSchema.parse({ email: 'user@test.com', password: 'anypass' })).not.toThrow();
    });

    it('rejects empty password', () => {
        expect(() => LoginSchema.parse({ email: 'user@test.com', password: '' })).toThrow();
    });

    it('rejects invalid email', () => {
        expect(() => LoginSchema.parse({ email: 'bademail', password: 'pass' })).toThrow();
    });
});

// ── LeadSchema ────────────────────────────────────────────────────────────────
describe('LeadSchema', () => {
    const valid = { name: 'John Doe', company: 'Acme Inc', email: 'john@acme.com' };

    it('accepts valid lead with default score', () => {
        const result = LeadSchema.parse(valid);
        expect(result.score).toBe(50);
    });

    it('accepts custom score within range', () => {
        expect(() => LeadSchema.parse({ ...valid, score: 75 })).not.toThrow();
    });

    it('rejects score above 100', () => {
        expect(() => LeadSchema.parse({ ...valid, score: 101 })).toThrow();
    });

    it('rejects score below 0', () => {
        expect(() => LeadSchema.parse({ ...valid, score: -1 })).toThrow();
    });

    it('rejects empty name', () => {
        expect(() => LeadSchema.parse({ ...valid, name: '' })).toThrow();
    });

    it('rejects invalid email', () => {
        expect(() => LeadSchema.parse({ ...valid, email: 'not-email' })).toThrow();
    });
});

// ── TicketSchema ──────────────────────────────────────────────────────────────
describe('TicketSchema', () => {
    const valid = { subject: 'System is down', priority: 'High', requester: 'user@org.com' };

    it('accepts valid ticket', () => {
        expect(() => TicketSchema.parse(valid)).not.toThrow();
    });

    it('rejects subject shorter than 5 characters', () => {
        expect(() => TicketSchema.parse({ ...valid, subject: 'Bug' })).toThrow();
    });

    it('rejects invalid priority value', () => {
        expect(() => TicketSchema.parse({ ...valid, priority: 'Urgent' })).toThrow();
    });

    it('accepts all valid priority values', () => {
        ['Low', 'Medium', 'High'].forEach(priority => {
            expect(() => TicketSchema.parse({ ...valid, priority })).not.toThrow();
        });
    });
});

// ── ApiKeySchema ─────────────────────────────────────────────────────────────
describe('ApiKeySchema', () => {
    it('accepts valid name', () => {
        expect(() => ApiKeySchema.parse({ name: 'Production Key' })).not.toThrow();
    });

    it('rejects name shorter than 3 characters', () => {
        expect(() => ApiKeySchema.parse({ name: 'ab' })).toThrow();
    });
});

// ── WebhookSchema ─────────────────────────────────────────────────────────────
describe('WebhookSchema', () => {
    it('accepts valid HTTPS webhook config', () => {
        expect(() => WebhookSchema.parse({ url: 'https://example.com/hook', events: ['lead.created'] })).not.toThrow();
    });

    it('rejects HTTP (non-HTTPS) URLs', () => {
        expect(() => WebhookSchema.parse({ url: 'http://example.com/hook', events: ['lead.created'] })).toThrow();
    });

    it('rejects empty events array', () => {
        expect(() => WebhookSchema.parse({ url: 'https://example.com', events: [] })).toThrow();
    });

    it('rejects invalid URL format', () => {
        expect(() => WebhookSchema.parse({ url: 'not-a-url', events: ['e'] })).toThrow();
    });
});

// ── AgentConfigSchema ─────────────────────────────────────────────────────────
describe('AgentConfigSchema', () => {
    const valid = { tone: 'Friendly', voiceName: 'Aria', pitch: 1.0, speed: 1.1 };

    it('accepts valid agent config', () => {
        expect(() => AgentConfigSchema.parse(valid)).not.toThrow();
    });

    it('rejects invalid tone enum value', () => {
        expect(() => AgentConfigSchema.parse({ ...valid, tone: 'Angry' })).toThrow();
    });

    it('rejects pitch below 0.5', () => {
        expect(() => AgentConfigSchema.parse({ ...valid, pitch: 0.4 })).toThrow();
    });

    it('rejects speed above 2.0', () => {
        expect(() => AgentConfigSchema.parse({ ...valid, speed: 2.1 })).toThrow();
    });

    it('accepts boundary values for pitch and speed', () => {
        expect(() => AgentConfigSchema.parse({ ...valid, pitch: 0.5, speed: 2.0 })).not.toThrow();
    });
});

// ── OrgSettingsSchema ─────────────────────────────────────────────────────────
describe('OrgSettingsSchema', () => {
    const valid = {
        company_name: 'VoxFlow Inc',
        website: 'https://voxflow.ai',
        support_email: 'support@voxflow.ai',
        timezone: 'UTC-5:00',
        retention_period: '90 Days',
        gdpr_enabled: true,
    };

    it('accepts valid org settings', () => {
        expect(() => OrgSettingsSchema.parse(valid)).not.toThrow();
    });

    it('rejects empty company name', () => {
        expect(() => OrgSettingsSchema.parse({ ...valid, company_name: '' })).toThrow();
    });

    it('rejects invalid support email', () => {
        expect(() => OrgSettingsSchema.parse({ ...valid, support_email: 'not-email' })).toThrow();
    });

    it('accepts empty string for website (optional)', () => {
        expect(() => OrgSettingsSchema.parse({ ...valid, website: '' })).not.toThrow();
    });
});
