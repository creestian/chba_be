import winston from 'winston';

// Custom log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Console format for development
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let log = `${timestamp} [${level}]: ${message}`;
    
    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta, null, 2)}`;
    }
    
    return log;
  })
);

export const setupLogger = (): winston.Logger => {
  const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: logFormat,
    defaultMeta: {
      service: 'chocobanana-api',
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development'
    },
    transports: [
      // Write all logs to console
      new winston.transports.Console({
        format: process.env.NODE_ENV === 'production' ? logFormat : consoleFormat
      }),
      
      // Write error logs to error.log file
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error',
        maxsize: 5242880, // 5MB
        maxFiles: 5
      }),
      
      // Write all logs to combined.log file
      new winston.transports.File({
        filename: 'logs/combined.log',
        maxsize: 5242880, // 5MB
        maxFiles: 5
      })
    ],
    
    // Handle uncaught exceptions and rejections
    exceptionHandlers: [
      new winston.transports.File({ filename: 'logs/exceptions.log' })
    ],
    rejectionHandlers: [
      new winston.transports.File({ filename: 'logs/rejections.log' })
    ]
  });

  // In production, also log to external service (e.g., CloudWatch, DataDog)
  if (process.env.NODE_ENV === 'production') {
    // Add production logging transport here
    // Example: logger.add(new CloudWatchTransport({ ... }));
  }

  return logger;
};

export const logger = setupLogger();

// Log levels:
// error: 0 - System errors, exceptions
// warn: 1 - Warning messages, deprecated features
// info: 2 - General information, API requests
// http: 3 - HTTP access logs
// verbose: 4 - Detailed operation info
// debug: 5 - Debug information
// silly: 6 - Everything

// Usage examples:
// logger.error('Database connection failed', { error: error.message });
// logger.warn('Rate limit approaching', { ip: req.ip, count: requestCount });
// logger.info('User authenticated', { userId: user.id });
// logger.debug('Processing image', { imageSize: data.length });