import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

interface UsageRecord {
  userId: string;
  date: string;
  count: number;
}

class UsageService {
  private usageCache = new Map<string, UsageRecord>();
  private readonly FREE_DAILY_LIMIT = 2;

  async checkUsageLimit(userId: string): Promise<boolean> {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const cacheKey = `${userId}_${today}`;
      
      // Check cache first
      let usage = this.usageCache.get(cacheKey);
      
      if (!usage) {
        // TODO: Query database for usage record
        // const dbUsage = await db.query('SELECT * FROM usage_logs WHERE user_id = $1 AND date = $2', [userId, today]);
        
        usage = {
          userId,
          date: today,
          count: 0
        };
        
        this.usageCache.set(cacheKey, usage);
      }

      const canProcess = usage.count < this.FREE_DAILY_LIMIT;

      logger.debug('Checking usage limit', {
        userId,
        date: today,
        currentCount: usage.count,
        limit: this.FREE_DAILY_LIMIT,
        canProcess
      });

      return canProcess;

    } catch (error) {
      logger.error('Failed to check usage limit:', error);
      throw new AppError('Failed to check usage limit', 500);
    }
  }

  async logUsage(userId: string): Promise<void> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const cacheKey = `${userId}_${today}`;
      
      let usage = this.usageCache.get(cacheKey);
      
      if (!usage) {
        usage = {
          userId,
          date: today,
          count: 0
        };
      }

      usage.count += 1;
      this.usageCache.set(cacheKey, usage);

      logger.info('Usage logged', {
        userId,
        date: today,
        newCount: usage.count
      });

      // TODO: Update database
      // await db.query(
      //   'INSERT INTO usage_logs (user_id, date, used_count) VALUES ($1, $2, $3) 
      //    ON CONFLICT (user_id, date) DO UPDATE SET used_count = $3',
      //   [userId, today, usage.count]
      // );

    } catch (error) {
      logger.error('Failed to log usage:', error);
      throw new AppError('Failed to log usage', 500);
    }
  }

  async getUserUsageToday(userId: string): Promise<{ used: number; remaining: number }> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const cacheKey = `${userId}_${today}`;
      
      const usage = this.usageCache.get(cacheKey);
      const used = usage?.count || 0;
      const remaining = Math.max(0, this.FREE_DAILY_LIMIT - used);

      return { used, remaining };

    } catch (error) {
      logger.error('Failed to get user usage:', error);
      throw new AppError('Failed to get usage data', 500);
    }
  }

  async resetDailyUsage(): Promise<void> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Clear old cache entries
      for (const key of this.usageCache.keys()) {
        if (!key.endsWith(`_${today}`)) {
          this.usageCache.delete(key);
        }
      }

      logger.info('Daily usage reset completed', { date: today });

    } catch (error) {
      logger.error('Failed to reset daily usage:', error);
    }
  }
}

export const usageService = new UsageService();

// Reset daily usage at midnight (for cache cleanup)
setInterval(() => {
  usageService.resetDailyUsage();
}, 24 * 60 * 60 * 1000); // 24 hours