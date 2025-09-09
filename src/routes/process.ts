import { Router } from 'express';
import { processController } from '../controllers/processController';
import { authMiddleware } from '../middleware/auth';
import { processRateLimit } from '../middleware/rateLimit';
import { validateProcessRequest } from '../middleware/validation';

const router = Router();

// POST /api/process - Main endpoint for image processing
router.post(
  '/',
  processRateLimit, // Strict rate limiting for processing
  authMiddleware, // Authentication required
  validateProcessRequest, // Input validation
  processController.processImage
);

export default router;