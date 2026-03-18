/**
 * @ai-app-builder/db
 *
 * Database package — Prisma schema and client setup.
 *
 * SETUP (to switch from in-memory to PostgreSQL):
 * 1. Add DATABASE_URL=postgresql://user:pass@localhost:5432/aiappbuilder to apps/api/.env
 * 2. cd packages/db && npx prisma generate && npx prisma migrate dev
 * 3. In apps/api/src/services/session.service.ts, replace the Map with Prisma calls
 *
 * Currently the API uses an in-memory Map for zero-dependency local dev.
 * This package is ready to plug in when persistence is needed.
 */

export type ProjectStatus = 'idea' | 'prd' | 'design' | 'ui' | 'code' | 'preview' | 'deployed';

export interface DbProject {
  id: string;
  idea: string;
  prd?: string;
  hld?: string;
  lld?: string;
  uiDesign?: string;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface DbProjectFile {
  id: string;
  projectId: string;
  path: string;
  content: string;
}

export interface DbDeploymentUrl {
  id: string;
  projectId: string;
  platform: 'vercel' | 'render' | 'docker';
  url: string;
}
