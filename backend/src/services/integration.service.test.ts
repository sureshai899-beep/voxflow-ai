import { describe, it, expect, vi, beforeEach } from 'vitest';
import { integrationService } from '../services/integration.service';
import { redisClient } from '../redis';
import { missedCallQueue } from '../queue';
import axios from 'axios';

vi.mock('../redis', () => ({
    redisClient: {
        set: vi.fn().mockResolvedValue('OK'),
        get: vi.fn().mockResolvedValue(null),
        del: vi.fn().mockResolvedValue(1),
    },
}));

vi.mock('../queue', () => ({
    missedCallQueue: {
        add: vi.fn(),
    },
}));

vi.mock('axios');

describe('IntegrationService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        process.env.GOOGLE_SHEETS_FAQ_ID = 'sheet123';
    });

    it('should queue a callback for missed calls', async () => {
        const body = { Status: 'missed', From: '+1234567890' };
        await integrationService.handleExotelWebhook(body);
        expect(missedCallQueue.add).toHaveBeenCalled();
    });

    it('should handle Twilio events (noop currently)', async () => {
        await integrationService.handleTwilioWhatsApp({});
        expect(true).toBe(true);
    });

    it('should sync FAQ from sheets', async () => {
        vi.mocked(axios.get).mockResolvedValue({ data: 'col1,col2' });
        const res = await integrationService.syncFAQ('org1');
        expect(redisClient.set).toHaveBeenCalled();
        expect(res.success).toBe(true);
    });

    it('should handle missing sheet ID by purging cache', async () => {
        delete process.env.GOOGLE_SHEETS_FAQ_ID;
        const res = await integrationService.syncFAQ('org1');
        expect(redisClient.del).toHaveBeenCalled();
        expect(res.message).toBe('Purged');
    });

    it('should clear FAQ cache', async () => {
        await integrationService.clearFAQCache('org1');
        expect(redisClient.del).toHaveBeenCalledTimes(2);
    });

    it('should handle sync failure', async () => {
        vi.mocked(axios.get).mockRejectedValue(new Error('fail'));
        await expect(integrationService.syncFAQ('org1')).rejects.toThrow();
    });
});
