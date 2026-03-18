import { Request, Response, NextFunction } from 'express';
import { getSession, updateSession } from '../services/session.service';
import { generatePRD, regeneratePRDWithFeedback, generateSystemDesign, generateUIDesign } from '../services/ai.service';

export async function generatePrdController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    const prd = await generatePRD(session.idea);
    const updated = updateSession(sessionId, { prd, status: 'prd' });
    res.json({ success: true, prd, session: updated });
  } catch (err) { next(err); }
}

export async function updatePrdController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId, prd } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    const updated = updateSession(sessionId, { prd });
    res.json({ success: true, session: updated });
  } catch (err) { next(err); }
}

/**
 * Regenerate PRD — optionally with feedback.
 * If cascadeDownstream=true, also regenerates system design + UI design so everything stays consistent.
 */
export async function regeneratePrdController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId, feedback, cascadeDownstream } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    // Regenerate PRD (with or without feedback)
    const prd = feedback
      ? await regeneratePRDWithFeedback(session.idea, session.prd || '', feedback)
      : await generatePRD(session.idea);

    let updatedFields: Record<string, any> = { prd };

    // Cascade: regenerate system design → UI design if they already exist
    if (cascadeDownstream) {
      if (session.hld || session.lld) {
        const { hld, lld } = await generateSystemDesign(prd);
        updatedFields.hld = hld;
        updatedFields.lld = lld;

        if (session.uiDesign) {
          const systemDesign = `${hld}\n\n${lld}`;
          const uiDesign = await generateUIDesign(prd, systemDesign);
          updatedFields.uiDesign = uiDesign;
        }
      }
      // Clear generated code — it's now stale
      updatedFields.generatedFiles = [];
    }

    const updated = updateSession(sessionId, updatedFields);
    res.json({ success: true, prd, session: updated });
  } catch (err) { next(err); }
}

export async function approvePrdController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
    if (!session.prd) return res.status(400).json({ success: false, error: 'No PRD to approve' });

    const updated = updateSession(sessionId, { status: 'design' });
    res.json({ success: true, message: 'PRD approved', session: updated });
  } catch (err) { next(err); }
}
