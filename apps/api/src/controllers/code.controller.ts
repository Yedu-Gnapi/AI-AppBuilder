import { Request, Response, NextFunction } from 'express';
import { getSession, updateSession } from '../services/session.service';
import { generateCode } from '../services/ai.service';

export async function generateCodeController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
    if (!session.prd) return res.status(400).json({ success: false, error: 'PRD required first' });

    const systemDesign = `${session.hld || ''}\n\n${session.lld || ''}`;
    const rawCode = await generateCode(
      session.idea,
      session.prd,
      systemDesign,
      session.uiDesign || '',
    );

    let generatedFiles: { path: string; content: string }[] = [];
    let detectedStack: any = {};

    try {
      // Strip markdown fences if the model added them
      const clean = rawCode.replace(/^```[a-z]*\n?/gm, '').replace(/^```$/gm, '').trim();
      const jsonMatch = clean.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        generatedFiles = parsed.files || [];
        detectedStack = parsed.techStack || {};
      }
    } catch {
      // Fallback: wrap the raw output as a README so the user still sees something
      generatedFiles = [
        {
          path: 'README.md',
          content: `# Generated App: ${session.idea}\n\n> ⚠️ The AI returned output that could not be parsed as JSON.\n> The raw response is below — copy the code manually.\n\n\`\`\`\n${rawCode}\n\`\`\``,
        },
      ];
    }

    const updated = updateSession(sessionId, { generatedFiles, status: 'preview' });
    res.json({ success: true, files: generatedFiles, techStack: detectedStack, session: updated });
  } catch (err) { next(err); }
}

export async function updateFileController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId, path, content } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    const files = session.generatedFiles || [];
    const idx = files.findIndex(f => f.path === path);
    if (idx >= 0) files[idx] = { path, content };
    else files.push({ path, content });

    const updated = updateSession(sessionId, { generatedFiles: files });
    res.json({ success: true, session: updated });
  } catch (err) { next(err); }
}

export async function addFileController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId, path, content } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    const files = [...(session.generatedFiles || []), { path, content: content || '' }];
    const updated = updateSession(sessionId, { generatedFiles: files });
    res.json({ success: true, session: updated });
  } catch (err) { next(err); }
}

export async function deleteFileController(req: Request, res: Response, next: NextFunction) {
  try {
    const { sessionId, path } = req.body;
    const session = getSession(sessionId);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });

    const files = (session.generatedFiles || []).filter(f => f.path !== path);
    const updated = updateSession(sessionId, { generatedFiles: files });
    res.json({ success: true, session: updated });
  } catch (err) { next(err); }
}

export async function getSessionController(req: Request, res: Response, next: NextFunction) {
  try {
    const session = getSession(req.params.id);
    if (!session) return res.status(404).json({ success: false, error: 'Session not found' });
    res.json({ success: true, session });
  } catch (err) { next(err); }
}
