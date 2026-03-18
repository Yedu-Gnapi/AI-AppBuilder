import { Request, Response, NextFunction } from 'express';
import { getSession, updateSession } from '../services/session.service';
import { generateUIDesign } from '../services/ai.service';

export async function generateUIController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
    if (!session.prd) return res.status(400).json({ success: false, error: 'PRD required first' });

    const systemDesign = `${session.hld || ''}\n\n${session.lld || ''}`;
    const uiDesign = await generateUIDesign(session.prd, systemDesign);
    const updated = updateSession(sessionId, { uiDesign, status: 'ui', generatedFiles: [] });
    res.json({ success: true, uiDesign, session: updated });
  } catch (err) { next(err); }
}

export async function updateUIController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId, uiDesign } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    // Clear stale generated code when UI design is manually updated
    const updated = updateSession(sessionId, { uiDesign, generatedFiles: [] });
    res.json({ success: true, session: updated });
  } catch (err) { next(err); }
}

export async function regenerateUIController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
    if (!session.prd) return res.status(400).json({ success: false, error: 'PRD required' });

    const systemDesign = `${session.hld || ''}\n\n${session.lld || ''}`;
    const uiDesign = await generateUIDesign(session.prd, systemDesign);
    const updated = updateSession(sessionId, { uiDesign, generatedFiles: [] });
    res.json({ success: true, uiDesign, session: updated });
  } catch (err) { next(err); }
}

export async function approveUIController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    const updated = updateSession(sessionId, { status: 'code' });
    res.json({ success: true, message: 'UI design approved', session: updated });
  } catch (err) { next(err); }
}
