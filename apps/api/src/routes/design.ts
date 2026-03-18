import { Router } from 'express';
import {
  generateDesignController,
  updateDesignController,
  regenerateDesignController,
  approveDesignController,
} from '../controllers/design.controller';
import { requireSession } from '../middleware/validation';

const router = Router();

router.post('/generate',    requireSession, generateDesignController);
router.put('/update',       requireSession, updateDesignController);
router.post('/regenerate',  requireSession, regenerateDesignController);
router.post('/approve',     requireSession, approveDesignController);

export default router;
