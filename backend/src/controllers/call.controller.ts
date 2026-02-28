import { Request, Response } from 'express';
import { callService } from '../services/call.service';
import { startCallSchema, endCallSchema, handoffCallSchema } from '../schemas/call.schema';
import { getDeepgramStreamToken, getDeepgramWsUrl } from '../deepgram';
import { logger } from '../logger';

import { createCircuitBreaker } from '../utils/circuit-breaker';

const deepgramBreaker = createCircuitBreaker(getDeepgramStreamToken, 'Deepgram-Token');

export class CallController {
    public async getAsrToken(req: Request, res: Response) {
        try {
            const result: any = await deepgramBreaker.fire('voxflow-live-asr');

            if (result.isCircuitOpen) {
                return res.status(503).json(result);
            }

            const token = result;
            const wsUrl = getDeepgramWsUrl(token);
            res.json({ success: true, token, wsUrl });
        } catch (err: any) {
            logger.error({ err: err.message }, 'CallController: ASR Token Protocol Failure');
            res.status(500).json({ success: false, error: 'Could not obtain ASR token' });
        }
    }

    public async startCall(req: Request, res: Response) {
        const data = startCallSchema.parse(req.body);
        const result = await callService.startCall(data);
        if (!result.success) {
            return res.status(result.status || 500).json(result);
        }
        res.json(result);
    }

    public async endCall(req: Request, res: Response) {
        const data = endCallSchema.parse(req.body);
        const result = await callService.endCall(data);
        res.json(result);
    }

    public async handoffCall(req: Request, res: Response) {
        const data = handoffCallSchema.parse(req.body);
        const result = await callService.handoffCall(data);
        if (!result.success) {
            return res.status(result.status || 500).json(result);
        }
        res.json(result);
    }

    public async getCallHistory(req: Request, res: Response) {
        const sessionId = req.params.sessionId as string;
        const state = await callService.getCallState(sessionId);
        if (!state) {
            return res.status(404).json({ success: false, error: 'Session not found' });
        }
        res.json({ success: true, state });
    }
}

export const callController = new CallController();
