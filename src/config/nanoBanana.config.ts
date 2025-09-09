import { config } from './env';
import { logger } from '../utils/logger';

export interface NanoBananaConfig {
  apiKey: string;
  baseUrl: string;
  timeout: number;
  maxRetries: number;
  retryDelay: number;
  supportedFormats: string[];
  maxImageSize: number; // in bytes
  defaultQuality: string;
  defaultStyle: string;
}

export const nanoBananaConfig: NanoBananaConfig = {
  apiKey: config.nanoBananaApiKey,
  baseUrl: config.nanoBananaBaseUrl,
  timeout: 60000, // 60 seconds
  maxRetries: 3,
  retryDelay: 1000, // 1 second
  supportedFormats: ['jpeg', 'jpg', 'png', 'webp'],
  maxImageSize: 10 * 1024 * 1024, // 10MB
  defaultQuality: 'high',
  defaultStyle: 'auto'
};

// Validate NanoBanana configuration
export const validateNanoBananaConfig = (): boolean => {
  const issues: string[] = [];
  
  if (!nanoBananaConfig.apiKey) {
    issues.push('NanoBanana API key is not configured');
  }
  
  if (!nanoBananaConfig.baseUrl) {
    issues.push('NanoBanana base URL is not configured');
  }
  
  try {
    new URL(nanoBananaConfig.baseUrl);
  } catch {
    issues.push('NanoBanana base URL is not a valid URL');
  }
  
  if (nanoBananaConfig.timeout < 1000) {
    issues.push('NanoBanana timeout should be at least 1000ms');
  }
  
  if (nanoBananaConfig.maxRetries < 0 || nanoBananaConfig.maxRetries > 5) {
    issues.push('NanoBanana max retries should be between 0 and 5');
  }
  
  if (issues.length > 0) {
    logger.error('NanoBanana configuration issues:', { issues });
    return false;
  }
  
  logger.info('NanoBanana configuration validated successfully', {
    baseUrl: nanoBananaConfig.baseUrl,
    timeout: nanoBananaConfig.timeout,
    maxRetries: nanoBananaConfig.maxRetries,
    supportedFormats: nanoBananaConfig.supportedFormats,
    hasApiKey: !!nanoBananaConfig.apiKey
  });
  
  return true;
};

// Get quality settings based on user tier
export const getQualitySettings = (isPremium: boolean) => {
  return {
    quality: isPremium ? 'ultra' : 'high',
    resolution: isPremium ? '4k' : '1080p',
    format: isPremium ? 'auto' : 'jpg',
    watermark: !isPremium,
    priority: isPremium ? 'high' : 'normal'
  };
};

// Get rate limits based on user tier
export const getRateLimits = (isPremium: boolean) => {
  return {
    requestsPerMinute: isPremium ? 10 : 2,
    requestsPerHour: isPremium ? 100 : 10,
    requestsPerDay: isPremium ? 1000 : 50,
    maxConcurrent: isPremium ? 3 : 1
  };
};

// API endpoints
export const endpoints = {
  process: '/v1/process',
  status: '/v1/status',
  models: '/v1/models',
  usage: '/v1/usage'
} as const;

// Error codes from NanoBanana API
export const errorCodes = {
  INVALID_IMAGE: 'invalid_image',
  UNSUPPORTED_FORMAT: 'unsupported_format',
  IMAGE_TOO_LARGE: 'image_too_large',
  RATE_LIMITED: 'rate_limited',
  QUOTA_EXCEEDED: 'quota_exceeded',
  PROCESSING_FAILED: 'processing_failed',
  MODEL_UNAVAILABLE: 'model_unavailable'
} as const;

export type NanoBananaErrorCode = typeof errorCodes[keyof typeof errorCodes];