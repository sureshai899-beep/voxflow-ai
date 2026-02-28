import { describe, it, expect, beforeEach, vi } from 'vitest';
import { telemetryService, TelemetryPacket } from '../../utils/telemetry';

describe('TelemetryService', () => {
    beforeEach(() => {
        telemetryService.clear();
    });

    // ── emit ────────────────────────────────────────────────────────────────────
    describe('emit', () => {
        it('stores a packet in the buffer', () => {
            telemetryService.emit('Neural Core', 'Test message', 'Info');
            const logs = telemetryService.getRecentLogs();
            expect(logs).toHaveLength(1);
            expect(logs[0].message).toBe('Test message');
        });

        it('sets correct severity on emitted packet', () => {
            telemetryService.emit('API Gateway', 'Sync failed', 'Error');
            expect(telemetryService.getRecentLogs()[0].severity).toBe('Error');
        });

        it('sets correct node on emitted packet', () => {
            telemetryService.emit('Auth Hub', 'Login event', 'Success');
            expect(telemetryService.getRecentLogs()[0].node).toBe('Auth Hub');
        });

        it('generates a unique id for each packet', () => {
            telemetryService.emit('CRM', 'event 1', 'Info');
            telemetryService.emit('CRM', 'event 2', 'Info');
            const logs = telemetryService.getRecentLogs();
            expect(logs[0].id).not.toBe(logs[1].id);
        });

        it('stores optional metadata on the packet', () => {
            const meta = { userId: 'u123', action: 'delete' };
            telemetryService.emit('Neural Core', 'With meta', 'Warning', meta);
            expect(telemetryService.getRecentLogs()[0].metadata).toEqual(meta);
        });

        it('prepends new packets (most recent first)', () => {
            telemetryService.emit('CRM', 'first', 'Info');
            telemetryService.emit('CRM', 'second', 'Info');
            const logs = telemetryService.getRecentLogs();
            expect(logs[0].message).toBe('second');
            expect(logs[1].message).toBe('first');
        });

        it('caps buffer size at 100 packets', () => {
            for (let i = 0; i < 105; i++) {
                telemetryService.emit('Neural Core', `event-${i}`, 'Info');
            }
            expect(telemetryService.getRecentLogs()).toHaveLength(100);
        });

        it('defaults severity to Info when not provided', () => {
            telemetryService.emit('CRM', 'default severity test');
            expect(telemetryService.getRecentLogs()[0].severity).toBe('Info');
        });
    });

    // ── subscribe ───────────────────────────────────────────────────────────────
    describe('subscribe', () => {
        it('calls listener when a packet is emitted', () => {
            const listener = vi.fn();
            telemetryService.subscribe(listener);
            telemetryService.emit('Neural Core', 'trigger', 'Info');
            expect(listener).toHaveBeenCalledTimes(1);
        });

        it('passes the full packet to the listener', () => {
            const listener = vi.fn();
            telemetryService.subscribe(listener);
            telemetryService.emit('Auth Hub', 'login attempt', 'Warning');
            const packet: TelemetryPacket = listener.mock.calls[0][0];
            expect(packet.message).toBe('login attempt');
            expect(packet.node).toBe('Auth Hub');
        });

        it('returns an unsubscribe function that stops callbacks', () => {
            const listener = vi.fn();
            const unsubscribe = telemetryService.subscribe(listener);
            unsubscribe();
            telemetryService.emit('Neural Core', 'after unsub', 'Info');
            expect(listener).not.toHaveBeenCalled();
        });

        it('supports multiple listeners simultaneously', () => {
            const l1 = vi.fn();
            const l2 = vi.fn();
            telemetryService.subscribe(l1);
            telemetryService.subscribe(l2);
            telemetryService.emit('CRM', 'multi', 'Info');
            expect(l1).toHaveBeenCalledTimes(1);
            expect(l2).toHaveBeenCalledTimes(1);
        });
    });

    // ── getRecentLogs / clear ───────────────────────────────────────────────────
    describe('getRecentLogs and clear', () => {
        it('returns empty array after clear', () => {
            telemetryService.emit('CRM', 'will be cleared', 'Info');
            telemetryService.clear();
            expect(telemetryService.getRecentLogs()).toHaveLength(0);
        });

        it('returns a copy of the buffer (immutable)', () => {
            telemetryService.emit('CRM', 'snapshot', 'Info');
            const logs1 = telemetryService.getRecentLogs();
            const logs2 = telemetryService.getRecentLogs();
            expect(logs1).not.toBe(logs2); // different array reference
            expect(logs1).toEqual(logs2);  // same contents
        });
    });
});
