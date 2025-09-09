import axios from 'axios';
import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

interface AppleReceiptValidation {
  status: number;
  receipt: {
    in_app: Array<{
      transaction_id: string;
      product_id: string;
      purchase_date_ms: string;
      expires_date_ms?: string;
    }>;
  };
}

interface GoogleReceiptValidation {
  purchaseState: number;
  purchaseTimeMillis: string;
  orderId: string;
  productId: string;
  expiryTimeMillis?: string;
}

interface ReceiptValidationResult {
  isValid: boolean;
  transactionId: string;
  purchaseDate: Date;
  expiryDate?: Date;
  productId: string;
}

interface SubscriptionData {
  productId: string;
  platform: 'ios' | 'android';
  transactionId: string;
  purchaseDate: Date;
  expiryDate?: Date;
}

class BillingService {
  private appleSharedSecret: string;
  private googleServiceAccount: any;

  constructor() {
    this.appleSharedSecret = process.env.APPLE_SHARED_SECRET || '';
    
    // Google Play service account setup would go here
    // this.googleServiceAccount = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT || '{}');
  }

  async validateReceipt(receipt: string, platform: 'ios' | 'android'): Promise<ReceiptValidationResult> {
    if (platform === 'ios') {
      return this.validateAppleReceipt(receipt);
    } else {
      return this.validateGoogleReceipt(receipt);
    }
  }

  private async validateAppleReceipt(receiptData: string): Promise<ReceiptValidationResult> {
    try {
      // Try production environment first
      let response = await this.callAppleAPI(receiptData, false);
      
      // If sandbox receipt in production, try sandbox
      if (response.status === 21007) {
        response = await this.callAppleAPI(receiptData, true);
      }

      if (response.status !== 0) {
        logger.warn('Apple receipt validation failed', { status: response.status });
        throw new AppError('Invalid Apple receipt', 400);
      }

      const latestTransaction = response.receipt.in_app[response.receipt.in_app.length - 1];
      
      if (!latestTransaction) {
        throw new AppError('No transactions found in receipt', 400);
      }

      return {
        isValid: true,
        transactionId: latestTransaction.transaction_id,
        purchaseDate: new Date(parseInt(latestTransaction.purchase_date_ms)),
        expiryDate: latestTransaction.expires_date_ms 
          ? new Date(parseInt(latestTransaction.expires_date_ms))
          : undefined,
        productId: latestTransaction.product_id
      };

    } catch (error) {
      logger.error('Apple receipt validation error:', error);
      throw new AppError('Failed to validate Apple receipt', 500);
    }
  }

  private async callAppleAPI(receiptData: string, sandbox: boolean): Promise<AppleReceiptValidation> {
    const url = sandbox 
      ? 'https://sandbox.itunes.apple.com/verifyReceipt'
      : 'https://buy.itunes.apple.com/verifyReceipt';

    const response = await axios.post(url, {
      'receipt-data': receiptData,
      'password': this.appleSharedSecret,
      'exclude-old-transactions': true
    });

    return response.data;
  }

  private async validateGoogleReceipt(receipt: string): Promise<ReceiptValidationResult> {
    try {
      // TODO: Implement Google Play receipt validation
      // This would involve using the Google Play Developer API
      // For now, return a mock validation
      
      logger.info('Google receipt validation - mock implementation');
      
      return {
        isValid: true,
        transactionId: `google_${Date.now()}`,
        purchaseDate: new Date(),
        productId: 'premium_monthly'
      };

    } catch (error) {
      logger.error('Google receipt validation error:', error);
      throw new AppError('Failed to validate Google receipt', 500);
    }
  }

  async updateUserSubscription(userId: string, subscriptionData: SubscriptionData): Promise<void> {
    try {
      // TODO: Implement database update for user subscription
      logger.info('Updating user subscription', {
        userId,
        productId: subscriptionData.productId,
        platform: subscriptionData.platform,
        transactionId: subscriptionData.transactionId
      });

      // Mock implementation - would update database
      // await db.query('UPDATE users SET is_premium = $1, subscription_data = $2 WHERE id = $3', 
      //   [true, subscriptionData, userId]);

    } catch (error) {
      logger.error('Failed to update user subscription:', error);
      throw new AppError('Failed to update subscription', 500);
    }
  }

  async getUserSubscription(userId: string): Promise<any> {
    try {
      // TODO: Implement database query for user subscription
      logger.info('Getting user subscription', { userId });
      
      // Mock implementation
      return null;

    } catch (error) {
      logger.error('Failed to get user subscription:', error);
      throw new AppError('Failed to get subscription status', 500);
    }
  }
}

export const billingService = new BillingService();