import axios from 'axios';
import * as cheerio from 'cheerio';
import { PDFParse } from 'pdf-parse';
import { supabase } from '../config';
import { logger } from '../logger';
import { createCircuitBreaker } from '../utils/circuit-breaker';

const scraperBreaker = createCircuitBreaker((url: string, options: any) => axios.get(url, options), 'URL-Scraper');

export class KnowledgeService {
    /**
     * Scrapes text content from a given URL.
     */
    public async scrapeUrl(url: string): Promise<string> {
        logger.info({ url }, 'KnowledgeService: Scraping URL');
        try {
            const result: any = await scraperBreaker.fire(url, {
                headers: {
                    'User-Agent': 'Voxflow-Neural-Bot/1.0'
                },
                timeout: 10000
            });

            if (result.isCircuitOpen) {
                throw new Error('Scraping service temporarily unavailable (Circuit Open)');
            }

            const { data } = result;
            const $ = cheerio.load(data);

            // Remove script and style elements
            $('script, style, nav, footer').remove();

            return $('body').text().replace(/\s\s+/g, ' ').trim();
        } catch (err: any) {
            logger.error({ err: err.message, url }, 'KnowledgeService: URL scraping failed');
            throw new Error(`Failed to scrape URL: ${err.message}`);
        }
    }

    /**
     * Extracts text from a PDF buffer.
     */
    public async processPdf(buffer: Buffer): Promise<string> {
        logger.info('KnowledgeService: Processing PDF buffer');
        try {
            const parser = new PDFParse({ data: buffer });
            const result = await parser.getText();
            return result.text.replace(/\s\s+/g, ' ').trim();
        } catch (err: any) {
            logger.error({ err: err.message }, 'KnowledgeService: PDF processing failed');
            throw new Error(`Failed to process PDF: ${err.message}`);
        }
    }

    /**
     * Ingests a new knowledge source and updates its status in Supabase.
     */
    public async ingestSource(orgId: string, sourceId: string, type: 'url' | 'file', content: string | Buffer) {
        try {
            let extractedText = '';
            if (type === 'url') {
                extractedText = await this.scrapeUrl(content as string);
            } else {
                extractedText = await this.processPdf(content as Buffer);
            }

            // Update status and save a snippet of metadata for RAG context
            const { error } = await supabase
                .from('knowledge_sources')
                .update({
                    status: 'indexed',
                    metadata: {
                        extracted_length: extractedText.length,
                        indexed_at: new Date().toISOString(),
                        preview: extractedText.substring(0, 200)
                    }
                })
                .eq('id', sourceId)
                .eq('organization_id', orgId);

            if (error) throw error;

            logger.info({ sourceId, orgId }, 'KnowledgeService: Source ingestion successful');
            return { success: true, length: extractedText.length };
        } catch (err: any) {
            logger.error({ err: err.message, sourceId }, 'KnowledgeService: Ingestion failed');

            await supabase
                .from('knowledge_sources')
                .update({ status: 'error', metadata: { error: err.message } })
                .eq('id', sourceId);

            throw err;
        }
    }
}

export const knowledgeService = new KnowledgeService();
