import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config';
import { logger } from '../logger';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        logger.warn({ path: req.path, ip: req.ip }, 'Auth: Missing or invalid authorization header');
        return res.status(401).json({
            success: false,
            error: 'Authentication Required',
            message: 'A valid Bearer token must be provided in the Authorization header.'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        (req as any).user = decoded;
        next();
    } catch (err: any) {
        logger.error({ err: err.message, path: req.path }, 'Auth: Token verification failed');
        return res.status(401).json({
            success: false,
            error: 'Invalid Token',
            message: err.message === 'jwt expired' ? 'Token has expired' : 'Malformed or invalid token'
        });
    }
};
