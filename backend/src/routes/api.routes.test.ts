import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';
import apiRoutes from '../routes/api.routes';
import { JWT_SECRET } from '../config';

// Mock all controllers
vi.mock('../controllers/call.controller', () => ({
    callController: {
        getAsrToken: vi.fn((req, res) => res.json({ success: true })),
        getCallHistory: vi.fn((req, res) => res.json({ success: true })),
        startCall: vi.fn((req, res) => res.json({ success: true })),
        endCall: vi.fn((req, res) => res.json({ success: true })),
        handoffCall: vi.fn((req, res) => res.json({ success: true })),
    },
}));

vi.mock('../controllers/telemetry.controller', () => ({
    telemetryController: {
        logTelemetry: vi.fn((req, res) => res.json({ success: true })),
    },
}));

vi.mock('../controllers/webhook.controller', () => ({
    webhookController: {
        exotelWebhook: vi.fn((req, res) => res.status(200).send('OK')),
        twilioWebhook: vi.fn((req, res) => res.status(200).send('OK')),
        sheetsSync: vi.fn((req, res) => res.json({ success: true })),
        getFAQUpdateStatus: vi.fn((req, res) => res.json({ success: true })),
        clearFAQCache: vi.fn((req, res) => res.json({ success: true })),
    },
}));

vi.mock('../controllers/knowledge.controller', () => ({
    knowledgeController: {
        ingest: vi.fn((req, res) => res.json({ success: true })),
        refreshSource: vi.fn((req, res) => res.json({ success: true })),
        getSources: vi.fn((req, res) => res.json({ success: true })),
        deleteSource: vi.fn((req, res) => res.json({ success: true })),
    },
}));

const app = express();
app.use(express.json());
app.use('/api', apiRoutes);

describe('API Integration Exhaustive', () => {
    const token = jwt.sign({ sub: 'user123' }, JWT_SECRET);

    it('should test knowledge routes', async () => {
        await request(app).post('/api/knowledge/ingest').set('Authorization', `Bearer ${token}`).send({});
        await request(app).post('/api/knowledge/refresh').set('Authorization', `Bearer ${token}`).send({});
        await request(app).get('/api/knowledge/sources/o1').set('Authorization', `Bearer ${token}`).send();
        await request(app).delete('/api/knowledge/sources/s1').set('Authorization', `Bearer ${token}`).send();
    });

    it('should test call routes', async () => {
        await request(app).get('/api/call/asr-token').set('Authorization', `Bearer ${token}`).send();
        await request(app).post('/api/call/start').set('Authorization', `Bearer ${token}`).send({});
        await request(app).post('/api/call/end').set('Authorization', `Bearer ${token}`).send({});
        await request(app).post('/api/call/handoff').set('Authorization', `Bearer ${token}`).send({});
        await request(app).get('/api/call/history/s1').set('Authorization', `Bearer ${token}`).send();
    });

    it('should test telemetry routes', async () => {
        await request(app).post('/api/telemetry/log').set('Authorization', `Bearer ${token}`).send({});
    });

    it('should test webhook routes (public)', async () => {
        await request(app).post('/api/webhooks/exotel').send({});
        await request(app).post('/api/webhooks/twilio').send({});
        await request(app).post('/api/webhooks/faq/sync').send({});
        await request(app).post('/api/webhooks/faq/clear').send({});
        await request(app).get('/api/webhooks/faq/status/o1').send();
    });
});
