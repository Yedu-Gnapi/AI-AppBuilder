import { Router } from 'express';
import {
  generateCodeController,
  updateFileController,
  addFileController,
  deleteFileController,
  getSessionController,
} from '../controllers/code.controller';
import { requireSession } from '../middleware/validation';

const router = Router();

router.post('/generate',      requireSession, generateCodeController);
router.put('/file',           requireSession, updateFileController);
router.post('/file',          requireSession, addFileController);
router.delete('/file',        requireSession, deleteFileController);
router.get('/session/:id',    getSessionController);

export default router;
