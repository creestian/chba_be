import { Router } from 'express';
import { promptsController } from '../controllers/promptsController';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// GET /api/prompts/trending - Get current trending prompts
router.get(
  '/trending',
  authMiddleware,
  promptsController.getTrendingPrompts
);

// GET /api/prompts/current - Get current month's prompts
router.get(
  '/current',
  authMiddleware,
  promptsController.getCurrentPrompts
);

export default router;