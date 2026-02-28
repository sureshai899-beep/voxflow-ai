import { Queue, Worker, Job } from 'bullmq';
import { bullMQConnections } from './redis';
import axios from 'axios';
import twilio from 'twilio';
import { logger } from './logger';

// Initialize Twilio Client
const twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID || 'AC_mock', process.env.TWILIO_AUTH_TOKEN || 'mock');

const callQueueName = 'overflow_calls';
const missedCallQueueName = 'missed_calls';

// Queue for overflow concurrent calls
export const callQueue = new Queue(callQueueName, {
    // @ts-ignore - bullmq and ioredis typing mismatch
    connection: bullMQConnections.connection,
});

// Queue for missed calls (wait 30s before callback)
export const missedCallQueue = new Queue(missedCallQueueName, {
    // @ts-ignore - bullmq and ioredis typing mismatch
    connection: bullMQConnections.connection,
});

// Worker to process overflow calls
// This simulates processing
export const callWorker = new Worker(
    callQueueName,
    async (job: Job) => {
        const { sessionId, phoneNumber, orgId } = job.data;
        logger.info({ sessionId, phoneNumber }, 'Processing overflow callback job');

        const { callService } = require('./services/call.service');
        await callService.triggerCallback(phoneNumber, orgId);
    },
    {
        // @ts-ignore - bullmq and ioredis typing mismatch
        connection: bullMQConnections.connection,
        concurrency: 5,
    }
);

export const missedCallWorker = new Worker(
    missedCallQueueName,
    async (job: Job) => {
        logger.info(`Executing delayed callback for missed call: ${job.data.phoneNumber}`);
        try {
            // Real Exotel API trigger
            const exotelSid = process.env.EXOTEL_SID || 'mock_sid';
            const exotelToken = process.env.EXOTEL_TOKEN || 'mock_token';
            const exotelSubdomain = process.env.EXOTEL_SUBDOMAIN || 'api.exotel.com';

            await axios.post(`https://${exotelSid}:${exotelToken}@${exotelSubdomain}/v1/Accounts/${exotelSid}/Calls/connect.json`, null, {
                params: {
                    From: job.data.phoneNumber,
                    To: process.env.EXOTEL_AGENT_NUMBER || '0123456789', // Agent app number
                    CallerId: process.env.EXOTEL_VIRTUAL_NUMBER || '0987654321', // Exotel virtual number
                }
            });
            logger.info(`Exotel callback initiated successfully to ${job.data.phoneNumber}`);
        } catch (error) {
            logger.warn(`Exotel callback failed for ${job.data.phoneNumber}, triggering fallback WhatsApp...`);
            try {
                await twilioClient.messages.create({
                    from: process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886',
                    to: `whatsapp:${job.data.phoneNumber}`,
                    body: `Hi there! We noticed we missed your call. How can we help you today? Reply to this message to chat with our support team.`
                });
                logger.info(`Fallback WhatsApp sent to ${job.data.phoneNumber}`);
            } catch (twError) {
                logger.error({ err: twError }, 'WhatsApp fallback also failed');
            }
        }
    },
    {
        // @ts-ignore - bullmq and ioredis typing mismatch
        connection: bullMQConnections.connection,
    }
);

callWorker.on('completed', (job: Job) => {
    logger.info(`Job ${job.id} has completed!`);
});

callWorker.on('failed', (job: Job | undefined, err: Error) => {
    logger.error({ err }, `Job ${job?.id} has failed`);
});
