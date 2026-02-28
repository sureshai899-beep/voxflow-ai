import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import http from 'http';
import { WebSocketServer } from 'ws';
import pinoHttp from 'pino-http';
import { z } from 'zod';
import { logger } from './logger';
import { broadcaster } from './services/broadcaster';
import apiRoutes from './routes/api.routes';
import { PORT, validateConfig } from './config';
import { resilienceMiddleware } from './middleware/resilience';
import { alertingService } from './services/alerting.service';

// ─── Startup Validation ───────────────────────────────────────────────────

try {
    validateConfig();
} catch (err: any) {
    logger.fatal({ err: err.message }, 'Neural-Core: Configuration validation failed');
    process.exit(1);
}

// ─── Swagger Setup ──────────────────────────────────────────────────────────

import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Voxflow AI: Neural Core API',
            version: '1.0.0',
            description: 'Sub-150ms Voice Intelligence Engine'
        },
        servers: [{ url: `http://localhost:${PORT}` }]
    },
    apis: ['./src/routes/*.ts']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// ─── App Setup ──────────────────────────────────────────────────────────────

const app = express();
const server = http.createServer(app);
const port = PORT;

// WebSocket setup with centralized broadcaster logic
const wss = new WebSocketServer({ server, path: '/ws' });
broadcaster.init(wss);

// ─── Middleware ──────────────────────────────────────────────────────────────

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(pinoHttp({ logger }));

// ─── Rate Limiting ─────────────────────────────────────────────────────────

import { adaptiveRateLimiter } from './middleware/rate-limit';
app.use('/api', adaptiveRateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    defaultLimit: 100         // 100 requests per window
}));

app.use(resilienceMiddleware);

// ─── API Routes ─────────────────────────────────────────────────────────────

app.use('/api', apiRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ─── Health Check ───────────────────────────────────────────────────────────

app.get('/health', (req, res) => {
    res.json({
        status: 'UP',
        timestamp: new Date().toISOString(),
        service: 'Neural-Core'
    });
});

// ─── Global Error Handler ────────────────────────────────────────────────────

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof z.ZodError) {
        return res.status(400).json({
            success: false,
            error: 'Schema Validation Failure',
            details: err.issues
        });
    }

    logger.error({
        err: err.message,
        stack: err.stack,
        path: req.path
    }, 'Neural-Core: Unhandled exception intercepted');

    alertingService.notify('HIGH', 'Neural-Core', `Unhandled Exception: ${err.message}`, { path: req.path });

    res.status(500).json({
        success: false,
        error: 'Critical core failure. Diagnostics required.'
    });
});

// ─── Initialization ──────────────────────────────────────────────────────────

server.listen(port, () => {
    logger.info(`Neural Core running on http://localhost:${port}`);
    logger.info(`WebSocket transmission active on ws://localhost:${port}/ws`);
    logger.info('BullMQ synchronization established');
});
