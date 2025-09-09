import { Request, Response } from 'express';
import { billingService } from '../services/billing';
import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    isPremium: boolean;
    token: string;
  };
}

interface PurchaseRequest extends AuthenticatedRequest {
  body: {
    receipt: string;
    platform: 'ios' | 'android';
    productId: string;
  };
}

class BillingController {
  async validatePurchase(req: PurchaseRequest, res: Response) {
    try {
      const { receipt, platform, productId } = req.body;
      const user = req.user!;

      logger.info('Validating purchase receipt', {
        userId: user.id,
        platform,
        productId
      });

      // Validate receipt with respective app store
      const validation = await billingService.validateReceipt(receipt, platform);

      if (!validation.isValid) {
        return res.status(400).json({
          error: 'Invalid receipt',
          message: 'The provided receipt could not be validated.'
        });
      }

      // Update user premium status
      await billingService.updateUserSubscription(user.id, {
        productId,
        platform,
        transactionId: validation.transactionId,
        purchaseDate: validation.purchaseDate,
        expiryDate: validation.expiryDate
      });

      logger.info('Purchase validated successfully', {
        userId: user.id,
        transactionId: validation.transactionId
      });

      res.json({
        success: true,
        subscription: {
          status: 'active',
          productId,
          expiryDate: validation.expiryDate
        }
      });

    } catch (error) {
      logger.error('Error validating purchase:', error);

      if (error instanceof AppError) {
        return res.status(error.statusCode).json({
          error: error.message,
          code: error.code
        });
      }

      res.status(500).json({
        error: 'Validation failed',
        message: 'Could not validate purchase receipt. Please try again.'
      });
    }
  }

  async getSubscriptionStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const user = req.user!;
      
      const subscription = await billingService.getUserSubscription(user.id);

      res.json({
        isPremium: user.isPremium,
        subscription: subscription || null
      });

    } catch (error) {
      logger.error('Error getting subscription status:', error);
      
      res.status(500).json({
        error: 'Failed to retrieve subscription status'
      });
    }
  }
}

export const billingController = new BillingController();