import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { logger } from '../utils/logger';

// Validation schema for process endpoint
const processSchema = Joi.object({
  imageData: Joi.string()
    .pattern(/^data:image\/(jpeg|jpg|png|webp);base64,/)
    .required()
    .messages({
      'string.pattern.base': 'imageData must be a valid base64 encoded image (JPEG, PNG, or WebP)'
    }),
  promptId: Joi.string()
    .uuid()
    .required()
    .messages({
      'string.uuid': 'promptId must be a valid UUID'
    })
});

// Validation schema for purchase validation
const purchaseSchema = Joi.object({
  receipt: Joi.string()
    .min(50)
    .required()
    .messages({
      'string.min': 'receipt must be at least 50 characters long'
    }),
  platform: Joi.string()
    .valid('ios', 'android')
    .required()
    .messages({
      'any.only': 'platform must be either "ios" or "android"'
    }),
  productId: Joi.string()
    .required()
    .messages({
      'string.base': 'productId is required'
    })
});

export const validateProcessRequest = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { error } = processSchema.validate(req.body);
  
  if (error) {
    logger.warn('Process request validation failed', {
      error: error.details[0].message,
      path: error.details[0].path,
      ip: req.ip
    });
    
    return res.status(400).json({
      error: 'Validation failed',
      message: error.details[0].message,
      field: error.details[0].path[0]
    });
  }
  
  next();
};

export const validatePurchaseRequest = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { error } = purchaseSchema.validate(req.body);
  
  if (error) {
    logger.warn('Purchase validation request failed', {
      error: error.details[0].message,
      path: error.details[0].path,
      ip: req.ip
    });
    
    return res.status(400).json({
      error: 'Validation failed',
      message: error.details[0].message,
      field: error.details[0].path[0]
    });
  }
  
  next();
};

// Middleware to validate image size
export const validateImageSize = (maxSizeMB: number = 10) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { imageData } = req.body;
    
    if (imageData) {
      // Calculate base64 size (approximate)
      const sizeInBytes = (imageData.length * 3) / 4;
      const sizeInMB = sizeInBytes / (1024 * 1024);
      
      if (sizeInMB > maxSizeMB) {
        logger.warn('Image size too large', {
          sizeInMB: sizeInMB.toFixed(2),
          maxSizeMB,
          ip: req.ip
        });
        
        return res.status(413).json({
          error: 'Image too large',
          message: `Image size must be less than ${maxSizeMB}MB`,
          currentSize: `${sizeInMB.toFixed(2)}MB`
        });
      }
    }
    
    next();
  };
};