import { Router } from 'express';
import { billingController } from '../controllers/billingController';
import { authMiddleware } from '../middleware/auth';
import { validatePurchaseRequest } from '../middleware/validation';

const router = Router();

// POST /api/billing/validate - Validate in-app purchase receipts
router.post(
  '/validate',
  authMiddleware,
  validatePurchaseRequest,
  billingController.validatePurchase
);

// GET /api/billing/status - Get user subscription status
router.get(
  '/status',
  authMiddleware,
  billingController.getSubscriptionStatus
);

export default router;