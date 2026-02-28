import { describe, it, expect, vi, beforeEach } from 'vitest';
import { log } from '../logger';
import { telemetryService } from '../telemetry';

// Mock telemetryService
vi.mock('../telemetry', () => ({
    telemetryService: {
        emit: vi.fn(),
    }
}));

// Mock pino
vi.mock('pino', () => ({
    default: vi.fn().mockReturnValue({
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
        debug: vi.fn(),
        fatal: vi.fn(),
    })
}));

describe('Logger Util', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('emits telemetry on info log', () => {
        log.info('System online', { status: 'ok' });
        expect(telemetryService.emit).toHaveBeenCalledWith(
            'Neural Core',
            'System online',
            'Info',
            { status: 'ok' }
        );
    });

    it('emits telemetry on warn log', () => {
        log.warn('Attention needed');
        expect(telemetryService.emit).toHaveBeenCalledWith(
            'Neural Core',
            'Attention needed',
            'Warning',
            undefined
        );
    });

    it('emits telemetry on error log', () => {
        log.error('Failure', { code: 500 });
        expect(telemetryService.emit).toHaveBeenCalledWith(
            'Neural Core',
            'Failure',
            'Error',
            { code: 500 }
        );
    });

    it('emits telemetry on debug log', () => {
        log.debug('Trace');
        expect(telemetryService.emit).toHaveBeenCalledWith(
            'Neural Core',
            'Trace',
            'Info',
            undefined
        );
    });

    it('emits telemetry on fatal log', () => {
        log.fatal('Node collapse');
        expect(telemetryService.emit).toHaveBeenCalledWith(
            'Neural Core',
            'Node collapse',
            'Critical',
            undefined
        );
    });
});
