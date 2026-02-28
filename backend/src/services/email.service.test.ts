import { describe, it, expect, vi, beforeEach } from 'vitest';
import { emailService } from '../services/email.service';

describe('EmailService', () => {
    it('should return success and a messageId when sending a notification', async () => {
        const res = await emailService.sendNotification('o1', 'a1', 't1', 'test@test.com');
        expect(res.success).toBe(true);
        expect(res.messageId).toMatch(/^msg_/);
    });
});
