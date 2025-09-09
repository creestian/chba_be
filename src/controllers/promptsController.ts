import { Request, Response } from 'express';
import { promptsService } from '../services/prompts';
import { logger } from '../utils/logger';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    isPremium: boolean;
    token: string;
  };
}

class PromptsController {
  async getTrendingPrompts(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user!;
      
      logger.info('Fetching trending prompts', {
        userId: user.id,
        isPremium: user.isPremium
      });

      const prompts = await promptsService.getTrendingPrompts(user.isPremium);

      res.json({
        success: true,
        prompts: prompts.map(prompt => ({
          id: prompt.id,
          title: prompt.title,
          preview: prompt.preview,
          category: prompt.category,
          isPremium: prompt.isPremium
        }))
      });

    } catch (error) {
      logger.error('Error fetching trending prompts:', error);
      
      res.status(500).json({
        error: 'Failed to fetch prompts',
        message: 'Could not retrieve trending prompts. Please try again.'
      });
    }
  }

  async getCurrentPrompts(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user!;
      
      const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
      const prompts = await promptsService.getPromptsByMonth(currentMonth, user.isPremium);

      res.json({
        success: true,
        month: currentMonth,
        prompts: prompts.map(prompt => ({
          id: prompt.id,
          title: prompt.title,
          preview: prompt.preview,
          category: prompt.category,
          isPremium: prompt.isPremium
        }))
      });

    } catch (error) {
      logger.error('Error fetching current prompts:', error);
      
      res.status(500).json({
        error: 'Failed to fetch prompts',
        message: 'Could not retrieve current prompts. Please try again.'
      });
    }
  }
}

export const promptsController = new PromptsController();