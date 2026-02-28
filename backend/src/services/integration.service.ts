import axios from 'axios';
import { redisClient } from '../redis';
import { missedCallQueue } from '../queue';
import { logger } from '../logger';
import { GOOGLE_SHEETS_FAQ_ID } from '../config';
import { createCircuitBreaker } from '../utils/circuit-breaker';

const syncBreaker = createCircuitBreaker((url: string) => axios.get(url), 'FAQ-Sync');

export class IntegrationService {
    public async handleExotelWebhook(body: any) {
        const { Status, From } = body;
        logger.info({ body }, 'IntegrationService: Exotel webhook arrived');

        if (Status === 'missed' || Status === 'no-answer') {
            await missedCallQueue.add('delayed_callback', { phoneNumber: From }, { delay: 30000 });
            logger.info({ phoneNumber: From }, 'IntegrationService: Missed call queued for 30s callback');
        }
    }

    public async handleTwilioWhatsApp(body: any) {
        logger.info({ body }, 'IntegrationService: Twilio WhatsApp event');
        // Future: Handle conversational state updates or media ingestion
    }

    public async syncFAQ(orgId: string, secret?: string) {
        // Simple security check for automated triggers
        if (secret && secret !== process.env.SHEETS_SYNC_SECRET) {
            logger.warn({ orgId }, 'IntegrationService: FAQ sync rejected (Invalid Secret)');
            throw new Error('Unauthorized');
        }

        logger.info({ orgId }, 'IntegrationService: Initializing FAQ synchronization');

        try {
            const sheetId = process.env.GOOGLE_SHEETS_FAQ_ID;

            if (sheetId) {
                const sheetUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv`;
                const result: any = await syncBreaker.fire(sheetUrl);

                if (result.isCircuitOpen) {
                    throw new Error('FAQ Sync service temporarily unavailable (Circuit Open)');
                }

                const response = result;
                const csvData = response.data;

                await redisClient.set(`faq_cache:${orgId}`, csvData);
                await redisClient.set(`faq_last_updated:${orgId}`, new Date().toISOString());
                logger.info({ orgId }, 'IntegrationService: FAQ cache synchronized');
                return { success: true, updatedAt: new Date().toISOString() };
            } else {
                await redisClient.del(`faq_cache:${orgId}`);
                logger.warn({ orgId }, 'IntegrationService: FAQ cache purged (SHEET_ID missing)');
                return { success: true, message: 'Purged' };
            }
        } catch (err: any) {
            logger.error({ err: err.message }, 'IntegrationService: FAQ sync protocol failure');
            throw err;
        }
    }

    public async clearFAQCache(orgId: string) {
        logger.warn({ orgId }, 'IntegrationService: Manual FAQ cache invalidation triggered');
        await redisClient.del(`faq_cache:${orgId}`);
        await redisClient.del(`faq_last_updated:${orgId}`);
        return { success: true, message: 'Cache Invalidation Successful' };
    }

    public async getFAQLastUpdated(orgId: string) {
        return await redisClient.get(`faq_last_updated:${orgId}`);
    }
}

export const integrationService = new IntegrationService();
