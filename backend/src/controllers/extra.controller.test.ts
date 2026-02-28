import { describe, it, expect, vi, beforeEach } from 'vitest';
import { KnowledgeController } from '../controllers/knowledge.controller';
import { WebhookController } from '../controllers/webhook.controller';
import { knowledgeService } from '../services/knowledge.service';
import { integrationService } from '../services/integration.service';

vi.mock('../services/knowledge.service');
vi.mock('../services/integration.service');

describe('KnowledgeController Unit', () => {
    let controller: KnowledgeController;
    let mockReq: any;
    let mockRes: any;

    beforeEach(() => {
        controller = new KnowledgeController();
        mockReq = { body: {} };
        mockRes = { json: vi.fn(), status: vi.fn().mockReturnThis(), send: vi.fn() };
    });

    it('ingest should call ingestSource', async () => {
        mockReq.body = { orgId: 'o1', sourceId: 's1', type: 'url', content: 'c' };
        vi.mocked(knowledgeService.ingestSource).mockResolvedValue({ success: true, length: 10 });
        await controller.ingest(mockReq, mockRes);
        expect(knowledgeService.ingestSource).toHaveBeenCalled();
    });

    it('refreshSource should call scraping', async () => {
        mockReq.body = { orgId: 'o1', sourceId: 's1', type: 'url', content: 'c' };
        vi.mocked(knowledgeService.scrapeUrl).mockResolvedValue('text');
        await controller.refreshSource(mockReq, mockRes);
        expect(mockRes.json).toHaveBeenCalled();
    });
});

describe('WebhookController Unit', () => {
    let controller: WebhookController;
    let mockReq: any;
    let mockRes: any;

    beforeEach(() => {
        controller = new WebhookController();
        mockReq = { body: {}, params: {} };
        mockRes = { json: vi.fn(), status: vi.fn().mockReturnThis(), send: vi.fn() };
    });

    it('exotelWebhook should return 200', async () => {
        await controller.exotelWebhook(mockReq, mockRes);
        expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('getFAQUpdateStatus should call service', async () => {
        mockReq.params.orgId = 'o1';
        vi.mocked(integrationService.getFAQLastUpdated).mockResolvedValue('now');
        await controller.getFAQUpdateStatus(mockReq, mockRes);
        expect(mockRes.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
    });
});
