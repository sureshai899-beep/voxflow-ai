import { z } from 'zod';

/**
 * Enterprise Sanitizer
 * Strips script tags, HTML entities, and suspicious patterns.
 */
export const sanitizeInput = (val: string): string => {
  if (typeof val !== 'string') return val;
  return val
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, "") // Strip scripts
    .replace(/on\w+="[^"]*"/gim, "") // Strip inline event handlers
    .replace(/javascript:[^"']*/gim, "") // Strip JS pseudo-protocols
    .replace(/<[^>]*>?/gm, '') // Strip remaining HTML
    .trim();
};

// --- Auth Schemas ---
export const SignupSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters").max(60).transform(sanitizeInput),
  email: z.string().email("Invalid enterprise email format").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters").regex(/[A-Z]/, "Password must contain an uppercase letter").regex(/[0-9]/, "Password must contain a number"),
});

export const LoginSchema = z.object({
  email: z.string().email("Invalid email format").toLowerCase(),
  password: z.string().min(1, "Access key is required"),
});

// --- CRM & Support Schemas ---
export const LeadSchema = z.object({
  name: z.string().min(1, "Name is required").max(100).transform(sanitizeInput),
  company: z.string().min(1, "Company is required").max(100).transform(sanitizeInput),
  email: z.string().email("Invalid contact email").toLowerCase(),
  score: z.number().min(0).max(100).optional().default(50),
});

export const TicketSchema = z.object({
  subject: z.string().min(5, "Subject must be at least 5 characters").max(250).transform(sanitizeInput),
  priority: z.enum(['Low', 'Medium', 'High']),
  requester: z.string().min(1, "Requester identifier is required").transform(sanitizeInput),
});

// --- User & Role Schemas ---
export const UserProvisionSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100).transform(sanitizeInput),
  email: z.string().email("Invalid email format").toLowerCase(),
  role: z.string().min(1, "Role assignment is required"),
});

export const RoleSchema = z.object({
  name: z.string().min(3, "Role name must be at least 3 characters").max(50).transform(sanitizeInput),
  description: z.string().min(10, "Description must be at least 10 characters").max(500).transform(sanitizeInput),
  color: z.string().min(1, "Color marker is required"),
});

// --- Developer & API Schemas ---
export const ApiKeySchema = z.object({
  name: z.string().min(3, "Label must be at least 3 characters").max(50).transform(sanitizeInput),
});

export const WebhookSchema = z.object({
  url: z.string().url("Must be a valid HTTPS URL").regex(/^https:/, "Webhooks must use secure HTTPS protocol"),
  events: z.array(z.string()).min(1, "At least one event trigger is required"),
});

export const IntegrationSchema = z.object({
  id: z.string(),
  status: z.enum(['Connected', 'Not Connected', 'Action Required']),
});

// --- Knowledge & AI Schemas ---
export const KnowledgeSourceSchema = z.object({
  name: z.string().url("Must be a valid URL for automated scraping"),
});

export const AgentConfigSchema = z.object({
  tone: z.enum(['Friendly', 'Formal', 'Empathetic']),
  voiceName: z.string().min(1, "Voice profile selection required"),
  pitch: z.number().min(0.5).max(2.0),
  speed: z.number().min(0.5).max(2.0),
});

// --- Org Settings ---
export const OrgSettingsSchema = z.object({
  company_name: z.string().min(1, "Company name is required").max(100).transform(sanitizeInput),
  website: z.string().url("Must be a valid URL").optional().or(z.string().length(0)),
  support_email: z.string().email("Invalid support email"),
  timezone: z.string().min(1, "Timezone selection is required"),
  retention_period: z.string().min(1, "Data retention policy is required"),
  gdpr_enabled: z.boolean(),
});