import { Router } from 'express';
import { createIdeaSession } from '../controllers/idea.controller';
import { validateBody } from '../middleware/validation';

const router = Router();

router.post('/generate', validateBody('idea'), createIdeaSession);

export default router;
