import { Request, Response } from 'express';
import { knowledgeService } from '../services/knowledge.service';
import { logger } from '../logger';

export class KnowledgeController {
    /**
     * Ingests a new knowledge source (URL or File).
     */
    public async ingest(req: Request, res: Response) {
        const { orgId, sourceId, type, content } = req.body;

        if (!orgId || !sourceId || !type || !content) {
            return res.status(400).json({ error: 'Missing required fields: orgId, sourceId, type, content' });
        }

        try {
            // Processing is usually async in a real system (queue), 
            // but for Phase 6 we'll implement it inline first for verification.
            const result = await knowledgeService.ingestSource(orgId, sourceId, type, content);
            res.json(result);
        } catch (err: any) {
            logger.error({ err: err.message, orgId, sourceId }, 'KnowledgeController: Ingestion failed');
            res.status(500).json({ error: err.message });
        }
    }

    /**
     * Manually triggers a scrape for a specific source.
     */
    public async refreshSource(req: Request, res: Response) {
        const { orgId, sourceId, type, source } = req.body;
        try {
            const result = await knowledgeService.ingestSource(orgId, sourceId, type, source);
            res.json(result);
        } catch (err: any) {
            res.status(500).json({ error: err.message });
        }
    }
}

export const knowledgeController = new KnowledgeController();
