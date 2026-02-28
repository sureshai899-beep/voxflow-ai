import { Request, Response } from 'express';
import { integrationService } from '../services/integration.service';

export class WebhookController {
    public async exotelWebhook(req: Request, res: Response) {
        await integrationService.handleExotelWebhook(req.body);
        res.status(200).send('OK');
    }

    public async twilioWebhook(req: Request, res: Response) {
        await integrationService.handleTwilioWhatsApp(req.body);
        res.status(200).send('OK');
    }

    public async sheetsSync(req: Request, res: Response) {
        const { orgId, secret } = req.body;
        if (!orgId) return res.status(400).send('orgId is required');

        try {
            const result = await integrationService.syncFAQ(orgId as string, secret);
            res.json(result);
        } catch (err: any) {
            if (err.message === 'Unauthorized') return res.status(401).send('Unauthorized');
            res.status(500).send(err.message);
        }
    }

    public async clearFAQCache(req: Request, res: Response) {
        const { orgId } = req.body;
        if (!orgId) return res.status(400).send('orgId is required');
        const result = await integrationService.clearFAQCache(orgId as string);
        res.json(result);
    }

    public async getFAQUpdateStatus(req: Request, res: Response) {
        const { orgId } = req.params;
        const lastUpdated = await integrationService.getFAQLastUpdated(orgId as string);
        res.json({ success: true, lastUpdated: lastUpdated || null });
    }
}

export const webhookController = new WebhookController();
