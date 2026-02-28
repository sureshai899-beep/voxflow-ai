
export type LogSeverity = 'Info' | 'Success' | 'Warning' | 'Error' | 'Critical';
export type SystemNode = 'Neural Core' | 'API Gateway' | 'Auth Hub' | 'Fiscal Bridge' | 'Inference Engine' | 'CRM' | 'Support';

export interface TelemetryPacket {
  id: string;
  timestamp: string;
  severity: LogSeverity;
  node: SystemNode;
  message: string;
  metadata?: any;
}

type TelemetryListener = (packet: TelemetryPacket) => void;

class TelemetryService {
  private listeners: Set<TelemetryListener> = new Set();
  private buffer: TelemetryPacket[] = [];
  private MAX_BUFFER_SIZE = 100;

  subscribe(listener: TelemetryListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(node: SystemNode, message: string, severity: LogSeverity = 'Info', metadata?: any) {
    const packet: TelemetryPacket = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      severity,
      node,
      message,
      metadata
    };

    this.buffer = [packet, ...this.buffer].slice(0, this.MAX_BUFFER_SIZE);
    this.listeners.forEach(l => l(packet));
  }

  getRecentLogs() {
    return [...this.buffer];
  }

  clear() {
    this.buffer = [];
  }
}

export const telemetryService = new TelemetryService();
