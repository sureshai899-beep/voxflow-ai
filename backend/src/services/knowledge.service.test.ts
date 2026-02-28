import { describe, it, expect, vi, beforeEach } from 'vitest';
import { knowledgeService } from '../services/knowledge.service';
import axios from 'axios';
import { supabase } from '../config';

vi.mock('axios');
vi.mock('../config', () => ({
    supabase: {
        from: vi.fn(() => ({
            update: vi.fn(() => ({
                eq: vi.fn().mockReturnThis(),
            })),
        })),
    },
}));

vi.mock('pdf-parse', () => {
    return {
        PDFParse: vi.fn().mockImplementation(function () {
            return {
                getText: vi.fn().mockResolvedValue({ text: 'mock text' }),
            };
        }),
    };
});

describe('KnowledgeService Exhaustive', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should scrape URL correctly', async () => {
        vi.mocked(axios.get).mockResolvedValue({ data: '<html><body>test</body></html>' });
        const res = await knowledgeService.scrapeUrl('http://test.com');
        expect(res).toBe('test');
    });

    it('should process PDF', async () => {
        const res = await knowledgeService.processPdf(Buffer.from('pdf'));
        expect(res).toBe('mock text');
    });

    it('should ingest source', async () => {
        vi.mocked(axios.get).mockResolvedValue({ data: 'content' });
        const res = await knowledgeService.ingestSource('o1', 's1', 'url', 'http://test.com');
        expect(res.success).toBe(true);
    });

    it('should handle ingest failure', async () => {
        vi.mocked(axios.get).mockRejectedValue(new Error('fail'));
        await expect(knowledgeService.ingestSource('o1', 's1', 'url', 'http://test.com')).rejects.toThrow();
    });
});
