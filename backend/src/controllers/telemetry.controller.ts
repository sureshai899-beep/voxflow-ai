import { Request, Response } from 'express';
import { telemetryService } from '../services/telemetry.service';
import { telemetrySchema } from '../schemas/telemetry.schema';

export class TelemetryController {
    public async logTelemetry(req: Request, res: Response) {
        const data = telemetrySchema.parse(req.body);
        await telemetryService.logCallTelemetry(data);
        res.json({ success: true });
    }
}

export const telemetryController = new TelemetryController();
