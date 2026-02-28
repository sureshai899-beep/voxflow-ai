import Redis from 'ioredis';
import { REDIS_URL } from './config';

const redisUrl = REDIS_URL;

const retryStrategy = (times: number) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
};

// Shared Redis connection for caching and state
export const redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: null, // Required by BullMQ
    retryStrategy,
    reconnectOnError: (err) => {
        const targetError = 'READONLY';
        if (err.message.includes(targetError)) {
            return true;
        }
        return false;
    }
});

// Create separate connections for BullMQ as recommended
export const bullMQConnections = {
    connection: new Redis(redisUrl, {
        maxRetriesPerRequest: null,
        retryStrategy
    }),
};

redisClient.on('error', (err) => {
    console.error('Redis connection error:', err);
});

redisClient.on('connect', () => {
    console.log('Redis connected successfully');
});

redisClient.on('reconnecting', () => {
    console.log('Redis reconnecting...');
});
