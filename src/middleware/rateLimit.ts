import rateLimit from 'express-rate-limit';
import { logger } from '../utils/logger';

// Strict rate limiting for image processing endpoint
export const processRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // Maximum 5 requests per minute per IP
  message: {
    error: 'Too many processing requests',
    message: 'You are sending too many requests. Please wait before trying again.',
    retryAfter: 60
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('Rate limit exceeded for processing endpoint', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path
    });
    
    res.status(429).json({
      error: 'Too many processing requests',
      message: 'You are sending too many requests. Please wait before trying again.',
      retryAfter: 60
    });
  }
});

// General API rate limiting
export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Maximum 100 requests per 15 minutes per IP
  message: {
    error: 'Too many requests',
    message: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn('General rate limit exceeded', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      path: req.path
    });
    
    res.status(429).json({
      error: 'Too many requests',
      message: 'Too many requests from this IP, please try again later.'
    });
  }
});

// Billing endpoint rate limiting
export const billingRateLimit = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 10, // Maximum 10 requests per 5 minutes per IP
  message: {
    error: 'Too many billing requests',
    message: 'Too many purchase validation requests. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});