// Shared TypeScript types for the frontend

export type ProjectTab = 'idea' | 'prd' | 'design' | 'ui' | 'code' | 'preview' | 'deploy';

export type ProjectStatus = 'idea' | 'prd' | 'design' | 'ui' | 'code' | 'preview' | 'deployed';

export interface GeneratedFile {
  path: string;
  content: string;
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
  deploymentUrls?: {
    frontend?: string;
    backend?: string;
    docker?: string;
  };
  createdAt: string;
  updatedAt: string;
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
}
