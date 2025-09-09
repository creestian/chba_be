import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

interface JwtPayload {
  userId: string;
  isPremium: boolean;
  iat: number;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    isPremium: boolean;
    token: string;
  };
}

export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // For development, create anonymous user
      if (process.env.NODE_ENV === 'development') {
        req.user = {
          id: `anon_${Date.now()}`,
          isPremium: false,
          token: 'anonymous'
        };
        return next();
      }
      
      throw new AppError('No token provided', 401);
    }

    const token = authHeader.substring(7);
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new AppError('JWT secret not configured', 500);
    }

    const decoded = jwt.verify(token, jwtSecret) as JwtPayload;

    // TODO: Validate user exists in database and get premium status
    req.user = {
      id: decoded.userId,
      isPremium: decoded.isPremium || false,
      token
    };

    logger.debug('User authenticated', {
      userId: req.user.id,
      isPremium: req.user.isPremium
    });

    next();
  } catch (error) {
    logger.warn('Authentication failed:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        error: 'Invalid token',
        message: 'The provided authentication token is invalid.'
      });
    }

    if (error instanceof AppError) {
      return res.status(error.statusCode).json({
        error: error.message,
        code: error.code
      });
    }

    res.status(500).json({
      error: 'Authentication failed',
      message: 'Could not authenticate request.'
    });
  }
};

// Generate JWT token for development/testing
export const generateDevToken = (userId: string, isPremium: boolean = false): string => {
  const jwtSecret = process.env.JWT_SECRET || 'dev-secret-key';
  
  return jwt.sign(
    {
      userId,
      isPremium,
    },
    jwtSecret,
    { expiresIn: '24h' }
  );
};