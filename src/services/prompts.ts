import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

interface Prompt {
  id: string;
  title: string;
  preview: string;
  category: string;
  promptText: string;
  isPremium: boolean;
  month: string;
  trending: boolean;
}

class PromptsService {
  private mockPrompts: Prompt[] = [
    {
      id: '1',
      title: 'Netflix Character Reveal',
      preview: 'Transform into a Netflix series character with dramatic reveal',
      category: 'Entertainment',
      promptText: 'Transform the uploaded image into a Netflix character reveal style with dramatic lighting, title card overlay, and cinematic composition.',
      isPremium: false,
      month: '2025-01',
      trending: true
    },
    {
      id: '2',
      title: '90s Rom-Com Poster',
      preview: 'Classic romantic comedy movie poster style transformation',
      category: 'Movies',
      promptText: 'Create a 90s romantic comedy movie poster featuring the uploaded image with soft lighting, pastel colors, and romantic typography overlay.',
      isPremium: false,
      month: '2025-01',
      trending: true
    },
    {
      id: '3',
      title: 'Anime Character',
      preview: 'Transform into a beautiful anime character',
      category: 'Animation',
      promptText: 'Convert the uploaded image to anime art style with large expressive eyes, colorful hair, and detailed shading in Japanese animation style.',
      isPremium: true,
      month: '2025-01',
      trending: true
    },
    {
      id: '4',
      title: 'Marvel Hero Transformation',
      preview: 'Become a superhero with comic book styling',
      category: 'Comics',
      promptText: 'Transform into a Marvel-style superhero with dynamic pose, colorful costume design, and comic book art styling with bold colors and dramatic shading.',
      isPremium: true,
      month: '2025-01',
      trending: false
    }
  ];

  async getTrendingPrompts(isPremium: boolean = false): Promise<Prompt[]> {
    try {
      logger.info('Fetching trending prompts', { isPremium });

      const trendingPrompts = this.mockPrompts.filter(prompt => {
        if (prompt.isPremium && !isPremium) {
          return false; // Hide premium prompts for free users
        }
        return prompt.trending;
      });

      return trendingPrompts;

    } catch (error) {
      logger.error('Failed to fetch trending prompts:', error);
      throw new AppError('Failed to fetch trending prompts', 500);
    }
  }

  async getPromptsByMonth(month: string, isPremium: boolean = false): Promise<Prompt[]> {
    try {
      logger.info('Fetching prompts by month', { month, isPremium });

      const monthlyPrompts = this.mockPrompts.filter(prompt => {
        if (prompt.month !== month) {
          return false;
        }
        if (prompt.isPremium && !isPremium) {
          return false; // Hide premium prompts for free users
        }
        return true;
      });

      return monthlyPrompts;

    } catch (error) {
      logger.error('Failed to fetch monthly prompts:', error);
      throw new AppError('Failed to fetch monthly prompts', 500);
    }
  }

  async getPromptById(promptId: string): Promise<Prompt | null> {
    try {
      const prompt = this.mockPrompts.find(p => p.id === promptId);
      return prompt || null;

    } catch (error) {
      logger.error('Failed to fetch prompt by ID:', error);
      throw new AppError('Failed to fetch prompt', 500);
    }
  }

  async updateMonthlyPrompts(newPrompts: Partial<Prompt>[]): Promise<void> {
    try {
      // TODO: Implement database update for monthly prompt rotation
      logger.info('Updating monthly prompts', { count: newPrompts.length });
      
      // This would typically update the database with new monthly prompts
      // await db.query('UPDATE prompts SET active = false WHERE month = $1', [previousMonth]);
      // await db.query('INSERT INTO prompts (...) VALUES (...)', newPrompts);

    } catch (error) {
      logger.error('Failed to update monthly prompts:', error);
      throw new AppError('Failed to update prompts', 500);
    }
  }
}

export const promptsService = new PromptsService();