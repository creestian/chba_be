import dotenv from 'dotenv';
import { logger } from '../utils/logger';

// Load environment variables
dotenv.config();

interface EnvironmentConfig {
  // Server
  port: number;
  nodeEnv: string;
  
  // Database
  databaseUrl: string;
  
  // Security
  jwtSecret: string;
  refreshSecret: string;
  
  // External APIs
  nanoBananaApiKey: string;
  nanoBananaBaseUrl: string;
  
  // Apple App Store
  appleSharedSecret: string;
  
  // Google Play
  googleServiceAccount: string;
  
  // Frontend
  frontendUrl: string;
  
  // Logging
  logLevel: string;
}

const getRequiredEnvVar = (name: string, defaultValue?: string): string => {
  const value = process.env[name] || defaultValue;
  if (!value) {
    logger.error(`Required environment variable ${name} is not set`);
    process.exit(1);
  }
  return value;
};

const getOptionalEnvVar = (name: string, defaultValue: string): string => {
  return process.env[name] || defaultValue;
};

export const config: EnvironmentConfig = {
  // Server Configuration
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: getOptionalEnvVar('NODE_ENV', 'development'),
  
  // Database
  databaseUrl: getRequiredEnvVar(
    'DATABASE_URL',
    'postgresql://localhost:5432/chocobanana'
  ),
  
  // Security Keys
  jwtSecret: getRequiredEnvVar(
    'JWT_SECRET',
    process.env.NODE_ENV === 'development' ? 'dev-jwt-secret-key' : undefined
  ),
  refreshSecret: getRequiredEnvVar(
    'REFRESH_SECRET',
    process.env.NODE_ENV === 'development' ? 'dev-refresh-secret-key' : undefined
  ),
  
  // External API Keys
  nanoBananaApiKey: getRequiredEnvVar('NANOBANANA_API_KEY'),
  nanoBananaBaseUrl: getOptionalEnvVar(
    'NANOBANANA_BASE_URL',
    'https://api.nanobanana.com'
  ),
  
  // App Store Configuration
  appleSharedSecret: getOptionalEnvVar('APPLE_SHARED_SECRET', ''),
  googleServiceAccount: getOptionalEnvVar('GOOGLE_SERVICE_ACCOUNT', '{}'),
  
  // Frontend Configuration
  frontendUrl: getOptionalEnvVar(
    'FRONTEND_URL',
    process.env.NODE_ENV === 'development' 
      ? 'http://localhost:5173' 
      : 'https://chocobanana.app'
  ),
  
  // Logging
  logLevel: getOptionalEnvVar('LOG_LEVEL', 'info')
};

// Validate configuration
export const validateConfig = (): void => {
  const errors: string[] = [];
  
  // Validate port
  if (isNaN(config.port) || config.port < 1 || config.port > 65535) {
    errors.push('PORT must be a valid port number (1-65535)');
  }
  
  // Validate JWT secrets in production
  if (config.nodeEnv === 'production') {
    if (config.jwtSecret === 'dev-jwt-secret-key') {
      errors.push('JWT_SECRET must be set to a secure value in production');
    }
    if (config.refreshSecret === 'dev-refresh-secret-key') {
      errors.push('REFRESH_SECRET must be set to a secure value in production');
    }
    if (!config.nanoBananaApiKey) {
      errors.push('NANOBANANA_API_KEY is required in production');
    }
  }
  
  // Validate URLs
  try {
    new URL(config.frontendUrl);
  } catch {
    errors.push('FRONTEND_URL must be a valid URL');
  }
  
  try {
    new URL(config.nanoBananaBaseUrl);
  } catch {
    errors.push('NANOBANANA_BASE_URL must be a valid URL');
  }
  
  if (errors.length > 0) {
    logger.error('Configuration validation failed:', { errors });
    process.exit(1);
  }
  
  logger.info('Configuration validated successfully', {
    nodeEnv: config.nodeEnv,
    port: config.port,
    frontendUrl: config.frontendUrl,
    logLevel: config.logLevel
  });
};

// Log configuration on startup (without sensitive data)
export const logConfig = (): void => {
  logger.info('Server configuration:', {
    nodeEnv: config.nodeEnv,
    port: config.port,
    frontendUrl: config.frontendUrl,
    nanoBananaBaseUrl: config.nanoBananaBaseUrl,
    logLevel: config.logLevel,
    // Don't log sensitive values
    hasJwtSecret: !!config.jwtSecret,
    hasNanoBananaApiKey: !!config.nanoBananaApiKey,
    hasAppleSharedSecret: !!config.appleSharedSecret
  });
};