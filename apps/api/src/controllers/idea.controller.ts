import { Request, Response, NextFunction } from 'express';
import { createSession } from '../services/session.service';

export async function createIdeaSession(req: Request, res: Response, next: NextFunction) {
  try {
    const { idea } = req.body;
    if (!idea?.trim()) {
      return res.status(400).json({ success: false, error: 'Idea is required' });
    }
    const session = createSession(idea.trim());
    res.json({
      success: true,
      sessionId: session.id,
      message: 'Session created. Call /api/prd/generate to generate PRD.',
    });
  } catch (err) {
    next(err);
  }
}
