import { Router } from 'express';
import { callController } from '../controllers/call.controller';
import { telemetryController } from '../controllers/telemetry.controller';
import { webhookController } from '../controllers/webhook.controller';
import { knowledgeController } from '../controllers/knowledge.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Apply authentication to all routes except public webhooks
router.use((req, res, next) => {
    if (req.path.startsWith('/webhooks/')) {
        return next();
    }
    authMiddleware(req, res, next);
});

/**
 * @openapi
 * /api/call/asr-token:
 *   get:
 *     summary: Request ephemeral ASR token
 *     tags: [Voice]
 */
router.get('/call/asr-token', callController.getAsrToken);

/**
 * @openapi
 * /api/call/history/{sessionId}:
 *   get:
 *     summary: Retrieve persistent dialog state
 *     tags: [Voice]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Returns conversation history and state
 */
router.get('/call/history/:sessionId', callController.getCallHistory);

/**
 * @openapi
 * /api/call/start:
 *   post:
 *     summary: Initialize a new voice session
 *     tags: [Voice]
 */
router.post('/call/start', callController.startCall);

/**
 * @openapi
 * /api/call/end:
 *   post:
 *     summary: Terminate an active voice session
 *     tags: [Voice]
 */
router.post('/call/end', callController.endCall);

/**
 * @openapi
 * /api/call/handoff:
 *   post:
 *     summary: Trigger human agent transfer
 *     tags: [Voice]
 */
router.post('/call/handoff', callController.handoffCall);

/**
 * @openapi
 * /api/call/log-telemetry:
 *   post:
 *     summary: Ingest performance metrics
 *     tags: [Observability]
 */
router.post('/call/log-telemetry', telemetryController.logTelemetry);

/**
 * @openapi
 * /api/webhooks/exotel:
 *   post:
 *     summary: Exotel telephony events
 *     tags: [Webhooks]
 */
router.post('/webhooks/exotel', webhookController.exotelWebhook);

/**
 * @openapi
 * /api/webhooks/twilio-whatsapp:
 *   post:
 *     summary: Twilio messaging callback
 *     tags: [Webhooks]
 */
router.post('/webhooks/twilio-whatsapp', webhookController.twilioWebhook);

/**
 * @openapi
 * /api/webhooks/sheets-sync:
 *   post:
 *     summary: Trigger FAQ synchronization
 *     tags: [Integrations]
 */
router.post('/webhooks/sheets-sync', webhookController.sheetsSync);

/**
 * @openapi
 * /api/faq/last-updated/{orgId}:
 *   get:
 *     summary: Check FAQ sync status
 *     parameters:
 *       - in: path
 *         name: orgId
 *         required: true
 *         schema:
 *           type: string
 *     tags: [Integrations]
 */
router.get('/faq/last-updated/:orgId', webhookController.getFAQUpdateStatus);

/**
 * @openapi
 * /api/knowledge/ingest:
 *   post:
 *     summary: Ingest new knowledge source (URL/File)
 *     tags: [Knowledge]
 */
router.post('/knowledge/ingest', knowledgeController.ingest);

/**
 * @openapi
 * /api/knowledge/refresh:
 *   post:
 *     summary: Re-scrape an existing source
 *     tags: [Knowledge]
 */
router.post('/knowledge/refresh', knowledgeController.refreshSource);

export default router;
