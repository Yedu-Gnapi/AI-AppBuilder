import { v4 as uuidv4 } from 'uuid';

export interface ProjectSession {
  id: string;
  idea: string;
  prd?: string;
  hld?: string;
  lld?: string;
  uiDesign?: string;
  generatedFiles?: { path: string; content: string }[];
  status: 'idea' | 'prd' | 'design' | 'ui' | 'code' | 'preview' | 'deployed';
  deploymentUrls?: { frontend?: string; backend?: string; docker?: string };
  createdAt: Date;
  updatedAt: Date;
}

const sessions = new Map<string, ProjectSession>();

export function createSession(idea: string): ProjectSession {
  const session: ProjectSession = {
    id: uuidv4(),
    idea,
    status: 'idea',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  sessions.set(session.id, session);
  return session;
}

export function getSession(id: string): ProjectSession | undefined {
  return sessions.get(id);
}

export function updateSession(id: string, data: Partial<ProjectSession>): ProjectSession | null {
  const session = sessions.get(id);
  if (!session) return null;
  const updated = { ...session, ...data, updatedAt: new Date() };
  sessions.set(id, updated);
  return updated;
}

export function getAllSessions(): ProjectSession[] {
  return Array.from(sessions.values()).sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}
