// Shared TypeScript types for the API

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface IdeaBody {
  idea: string;
}

export interface SessionBody {
  sessionId: string;
}

export interface PrdUpdateBody extends SessionBody {
  prd: string;
}

export interface PrdRegenerateBody extends SessionBody {
  feedback?: string;
}

export interface DesignUpdateBody extends SessionBody {
  hld: string;
  lld: string;
}

export interface UIUpdateBody extends SessionBody {
  uiDesign: string;
}

export interface FileUpdateBody extends SessionBody {
  path: string;
  content: string;
}

export interface FileDeleteBody extends SessionBody {
  path: string;
}
