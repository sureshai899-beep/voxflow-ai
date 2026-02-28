import pino from 'pino';
import { telemetryService, LogSeverity, SystemNode } from './telemetry';

/**
 * Centralized Logger Substrate
 * Implements a singleton pattern for structured, leveled logging across
 * the entire VoxAssist architecture.
 */
const logger = pino({
  browser: {
    asObject: true,
  },
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  base: {
    env: process.env.NODE_ENV,
    app: 'voxassist-vision-console',
    version: '1.0.0-neural-v2'
  }
});

const mapSeverity = (level: string): LogSeverity => {
  switch(level) {
    case 'error': return 'Error';
    case 'warn': return 'Warning';
    case 'info': return 'Info';
    case 'debug': return 'Info';
    case 'fatal': return 'Critical';
    default: return 'Info';
  }
};

export const log = {
  info: (msg: string, details?: any) => {
    logger.info(details, msg);
    telemetryService.emit('Neural Core', msg, 'Info', details);
  },
  warn: (msg: string, details?: any) => {
    logger.warn(details, msg);
    telemetryService.emit('Neural Core', msg, 'Warning', details);
  },
  error: (msg: string, details?: any) => {
    logger.error(details, msg);
    telemetryService.emit('Neural Core', msg, 'Error', details);
  },
  debug: (msg: string, details?: any) => {
    logger.debug(details, msg);
    telemetryService.emit('Neural Core', msg, 'Info', details);
  },
  fatal: (msg: string, details?: any) => {
    logger.fatal(details, msg);
    telemetryService.emit('Neural Core', msg, 'Critical', details);
  },
};

export default log;