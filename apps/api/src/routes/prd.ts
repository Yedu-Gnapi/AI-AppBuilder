import { Router } from 'express';
import {
  generatePrdController,
  updatePrdController,
  regeneratePrdController,
  approvePrdController,
} from '../controllers/prd.controller';
import { requireSession } from '../middleware/validation';

const router = Router();

router.post('/generate',    requireSession, generatePrdController);
router.put('/update',       requireSession, updatePrdController);
router.post('/regenerate',  requireSession, regeneratePrdController);
router.post('/approve',     requireSession, approvePrdController);

export default router;
