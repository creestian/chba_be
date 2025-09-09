import { Request, Response } from 'express';
import { nanoBananaService } from '../services/nanoBanana';
import { usageService } from '../services/usage';
import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

interface ProcessRequest extends Request {
  user?: {
    id: string;
    isPremium: boolean;
    token: string;
  };
  body: {
    imageData: string;
    promptId: string;
  };
}

class ProcessController {
  async processImage(req: ProcessRequest, res: Response) {
    try {
      const { imageData, promptId } = req.body;
      const user = req.user!;

      logger.info('Processing image request', {
        userId: user.id,
        promptId,
        isPremium: user.isPremium
      });

      // Check usage limits for free users
      if (!user.isPremium) {
        const canProcess = await usageService.checkUsageLimit(user.id);
        if (!canProcess) {
          return res.status(429).json({
            error: 'Usage limit exceeded',
            message: 'You have reached your daily limit of 2 free generations. Upgrade to premium for unlimited access.',
            requiresUpgrade: true
          });
        }
      }

      // Validate image data
      if (!imageData || !imageData.startsWith('data:image/')) {
        throw new AppError('Invalid image data format', 400);
      }

      // Get prompt details
      const prompt = await this.getPromptById(promptId);
      if (!prompt) {
        throw new AppError('Prompt not found', 404);
      }

      // Process image with NanoBanana
      const result = await nanoBananaService.processImage(imageData, prompt);

      // Log usage for free users
      if (!user.isPremium) {
        await usageService.logUsage(user.id);
      }

      logger.info('Image processed successfully', {
        userId: user.id,
        promptId,
        resultType: result.type
      });

      res.json({
        success: true,
        result: {
          type: result.type,
          url: result.url,
          metadata: result.metadata
        }
      });

    } catch (error) {
      logger.error('Error processing image:', error);

      if (error instanceof AppError) {
        return res.status(error.statusCode).json({
          error: error.message,
          code: error.code
        });
      }

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to process image. Please try again.'
      });
    }
  }

  private async getPromptById(promptId: string) {
    // TODO: Implement prompt retrieval from database
    // For now, return a mock prompt
    return {
      id: promptId,
      title: 'Netflix Character Reveal',
      promptText: 'Transform the uploaded image into a Netflix character reveal style with dramatic lighting and title card overlay.',
      category: 'Entertainment'
    };
  }
}

export const processController = new ProcessController();