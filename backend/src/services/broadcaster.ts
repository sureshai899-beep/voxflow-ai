import { WebSocket, WebSocketServer } from 'ws';
import { logger } from '../logger';

export class Broadcaster {
    private static instance: Broadcaster;
    private wss: WebSocketServer | null = null;
    private connectedClients = new Set<WebSocket>();

    private constructor() { }

    public static getInstance(): Broadcaster {
        if (!Broadcaster.instance) {
            Broadcaster.instance = new Broadcaster();
        }
        return Broadcaster.instance;
    }

    public init(wss: WebSocketServer) {
        this.wss = wss;
        this.wss.on('connection', (ws) => {
            this.connectedClients.add(ws);
            logger.info('Broadcaster: WebSocket client linked');

            ws.on('close', () => {
                this.connectedClients.delete(ws);
                logger.info('Broadcaster: WebSocket client unlinked');
            });

            ws.on('error', (err) => {
                logger.error({ err: err.message }, 'Broadcaster: WebSocket client error');
                this.connectedClients.delete(ws);
            });
        });
    }

    public emit(event: string, data: any) {
        const payload = JSON.stringify({
            event,
            data,
            ts: Date.now(),
            origin: 'Neural-Core'
        });

        let successCount = 0;
        for (const client of this.connectedClients) {
            if (client.readyState === WebSocket.OPEN) {
                client.send(payload);
                successCount++;
            }
        }

        if (successCount > 0) {
            logger.debug({ event, clients: successCount }, 'Broadcaster: Pulse emitted');
        }
    }
}

export const broadcaster = Broadcaster.getInstance();
