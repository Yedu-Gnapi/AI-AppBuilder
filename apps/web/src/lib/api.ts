import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const api = axios.create({ baseURL: API_BASE });

export const ideaApi = {
  create: (idea: string) => api.post('/idea/generate', { idea }),
};

export const prdApi = {
  generate: (sessionId: string) => api.post('/prd/generate', { sessionId }),
  update: (sessionId: string, prd: string) => api.put('/prd/update', { sessionId, prd }),
  /** regenerate — optionally with feedback; cascadeDownstream triggers system design + UI regen */
  regenerate: (sessionId: string, feedback?: string, cascadeDownstream = false) =>
    api.post('/prd/regenerate', { sessionId, feedback, cascadeDownstream }),
  approve: (sessionId: string) => api.post('/prd/approve', { sessionId }),
};

export const designApi = {
  generate: (sessionId: string) => api.post('/design/generate', { sessionId }),
  update: (sessionId: string, hld: string, lld: string) =>
    api.put('/design/update', { sessionId, hld, lld }),
  /** cascadeDownstream=true also regenerates UI design */
  regenerate: (sessionId: string, cascadeDownstream = false) =>
    api.post('/design/regenerate', { sessionId, cascadeDownstream }),
  approve: (sessionId: string) => api.post('/design/approve', { sessionId }),
};

export const uiApi = {
  generate: (sessionId: string) => api.post('/ui/generate', { sessionId }),
  update: (sessionId: string, uiDesign: string) => api.put('/ui/update', { sessionId, uiDesign }),
  regenerate: (sessionId: string) => api.post('/ui/regenerate', { sessionId }),
  approve: (sessionId: string) => api.post('/ui/approve', { sessionId }),
};

export const codeApi = {
  generate: (sessionId: string) => api.post('/code/generate', { sessionId }),
  updateFile: (sessionId: string, path: string, content: string) =>
    api.put('/code/file', { sessionId, path, content }),
  addFile: (sessionId: string, path: string, content?: string) =>
    api.post('/code/file', { sessionId, path, content }),
  deleteFile: (sessionId: string, path: string) =>
    api.delete('/code/file', { data: { sessionId, path } }),
  getSession: (sessionId: string) => api.get(`/code/session/${sessionId}`),
};

export const deployApi = {
  vercel: (sessionId: string) => api.post('/deploy/vercel', { sessionId }),
  render: (sessionId: string) => api.post('/deploy/render', { sessionId }),
  docker: (sessionId: string) => api.post('/deploy/docker', { sessionId }),
};
