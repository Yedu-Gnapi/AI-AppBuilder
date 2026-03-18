import { Router } from 'express';
import {
  deployVercelController,
  deployRenderController,
  deployDockerController,
} from '../controllers/deploy.controller';
import { requireSession } from '../middleware/validation';

const router = Router();

router.post('/vercel',  requireSession, deployVercelController);
router.post('/render',  requireSession, deployRenderController);
router.post('/docker',  requireSession, deployDockerController);

export default router;
