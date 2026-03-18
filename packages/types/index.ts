/**
 * @ai-app-builder/types
 * Shared TypeScript types used by both apps/web and apps/api
 */

export type ProjectStatus =
  | 'idea'
  | 'prd'
  | 'design'
  | 'ui'
  | 'code'
  | 'preview'
  | 'deployed';

export type ProjectTab =
  | 'idea'
  | 'prd'
  | 'design'
  | 'ui'
  | 'code'
  | 'preview'
  | 'deploy';

export interface GeneratedFile {
  path: string;
  content: string;
}

export interface DeploymentUrls {
  frontend?: string;
  backend?: string;
  docker?: string;
}

export interface ProjectSession {
  id: string;
  idea: string;
  prd?: string;
  hld?: string;
  lld?: string;
  uiDesign?: string;
  generatedFiles?: GeneratedFile[];
  status: ProjectStatus;
  deploymentUrls?: DeploymentUrls;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface DeployResult {
  platform: 'vercel' | 'render' | 'docker';
  url: string;
  logs: string[];
  session: ProjectSession;
}

export interface CodeGenerationResult {
  files: GeneratedFile[];
  session: ProjectSession;
}
