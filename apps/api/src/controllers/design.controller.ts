import { Request, Response, NextFunction } from 'express';
import { getSession, updateSession } from '../services/session.service';
import { generateSystemDesign, generateUIDesign } from '../services/ai.service';

export async function generateDesignController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
    if (!session.prd) return res.status(400).json({ success: false, error: 'PRD required first' });

    const { hld, lld } = await generateSystemDesign(session.prd);
    const updated = updateSession(sessionId, { hld, lld, status: 'design' });
    res.json({ success: true, hld, lld, session: updated });
  } catch (err) { next(err); }
}

export async function updateDesignController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId, hld, lld } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    const updated = updateSession(sessionId, { hld, lld });
    res.json({ success: true, session: updated });
  } catch (err) { next(err); }
}

/**
 * Regenerate system design from the CURRENT PRD in the session.
 * If cascadeDownstream=true, also regenerates UI design to stay in sync.
 */
export async function regenerateDesignController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId, cascadeDownstream } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
    if (!session.prd) return res.status(400).json({ success: false, error: 'PRD required' });

    const { hld, lld } = await generateSystemDesign(session.prd);
    let updatedFields: Record<string, any> = { hld, lld };

    if (cascadeDownstream && session.uiDesign) {
      const systemDesign = `${hld}\n\n${lld}`;
      const uiDesign = await generateUIDesign(session.prd, systemDesign);
      updatedFields.uiDesign = uiDesign;
    }

    // Clear stale generated code
    updatedFields.generatedFiles = [];

    const updated = updateSession(sessionId, updatedFields);
    res.json({ success: true, hld, lld, session: updated });
  } catch (err) { next(err); }
}

export async function approveDesignController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    const updated = updateSession(sessionId, { status: 'ui' });
    res.json({ success: true, message: 'System design approved', session: updated });
  } catch (err) { next(err); }
}
