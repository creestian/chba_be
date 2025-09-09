import axios, { AxiosInstance } from 'axios';
import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

interface NanoBananaResponse {
  type: 'image' | 'video';
  url: string;
  metadata: {
    width: number;
    height: number;
    format: string;
    duration?: number;
  };
}

interface ProcessOptions {
  id: string;
  title: string;
  promptText: string;
  category: string;
}

class NanoBananaService {
  private client: AxiosInstance;
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.NANOBANANA_API_KEY || '';
    this.baseUrl = process.env.NANOBANANA_BASE_URL || 'https://api.nanobanana.com';

    if (!this.apiKey) {
      logger.error('NanoBanana API key not configured');
      throw new Error('NanoBanana API key is required');
    }

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 60000, // 60 seconds for AI processing
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'Chocobanana/1.0.0'
      }
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      (config) => {
        logger.debug('Making NanoBanana API request', {
          url: config.url,
          method: config.method?.toUpperCase()
        });
        return config;
      },
      (error) => {
        logger.error('NanoBanana request error:', error);
        return Promise.reject(error);
      }
    );

    this.client.interceptors.response.use(
      (response) => {
        logger.debug('NanoBanana API response received', {
          status: response.status,
          url: response.config.url
        });
        return response;
      },
      (error) => {
        logger.error('NanoBanana API error:', {
          status: error.response?.status,
          message: error.response?.data?.message || error.message,
          url: error.config?.url
        });

        // Transform API errors to application errors
        if (error.response?.status === 429) {
          throw new AppError('Rate limit exceeded', 429);
        } else if (error.response?.status === 402) {
          throw new AppError('API quota exceeded', 402);
        } else if (error.response?.status >= 500) {
          throw new AppError('AI service temporarily unavailable', 503);
        }

        throw new AppError('Failed to process image with AI service', 500);
      }
    );
  }

  async processImage(imageData: string, prompt: ProcessOptions): Promise<NanoBananaResponse> {
    try {
      logger.info('Processing image with NanoBanana', {
        promptId: prompt.id,
        promptTitle: prompt.title,
        category: prompt.category
      });

      // Remove data URL prefix to get base64 data
      const base64Data = imageData.replace(/^data:image\/[a-z]+;base64,/, '');

      const response = await this.client.post('/v1/process', {
        image: base64Data,
        prompt: {
          text: prompt.promptText,
          style: prompt.category,
          settings: {
            quality: 'high',
            format: 'auto' // Let API decide between image/video
          }
        }
      });

      const result = response.data;

      if (!result.success) {
        throw new AppError('AI processing failed', 500);
      }

      logger.info('NanoBanana processing completed', {
        promptId: prompt.id,
        resultType: result.output.type,
        processingTime: result.metadata?.processingTime
      });

      return {
        type: result.output.type,
        url: result.output.url,
        metadata: {
          width: result.output.width || 1024,
          height: result.output.height || 1024,
          format: result.output.format || 'png',
          duration: result.output.duration
        }
      };

    } catch (error) {
      logger.error('NanoBanana processing failed:', error);

      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError('Failed to process image', 500);
    }
  }

  async checkStatus(): Promise<{ status: string; credits: number }> {
    try {
      const response = await this.client.get('/v1/status');
      return {
        status: response.data.status,
        credits: response.data.credits || 0
      };
    } catch (error) {
      logger.error('Failed to check NanoBanana status:', error);
      throw new AppError('Could not check AI service status', 500);
    }
  }
}

export const nanoBananaService = new NanoBananaService();