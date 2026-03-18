import { Router } from 'express';
import {
  generateUIController,
  updateUIController,
  regenerateUIController,
  approveUIController,
} from '../controllers/ui.controller';
import { requireSession } from '../middleware/validation';

const router = Router();

router.post('/generate',    requireSession, generateUIController);
router.put('/update',       requireSession, updateUIController);
router.post('/regenerate',  requireSession, regenerateUIController);
router.post('/approve',     requireSession, approveUIController);

export default router;
