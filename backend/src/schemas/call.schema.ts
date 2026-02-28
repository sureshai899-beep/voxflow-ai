import { z } from 'zod';

export const startCallSchema = z.object({
    sessionId: z.string().min(1),
    phoneNumber: z.string().min(5),
    orgId: z.string().optional(),
    limit: z.number().optional().default(15),
});

export const endCallSchema = z.object({
    sessionId: z.string().min(1),
    phoneNumber: z.string().min(5),
    summary: z.string().optional(),
    callDuration: z.number().optional(),
});

export const handoffCallSchema = z.object({
    sessionId: z.string().min(1),
    phoneNumber: z.string().min(5),
    agentNumber: z.string().min(5),
    whisperContext: z.string().optional(),
    confidenceScore: z.number().min(0).max(1).optional(),
});
