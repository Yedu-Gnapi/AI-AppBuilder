import { create } from 'zustand';

export type ProjectTab = 'idea' | 'prd' | 'design' | 'ui' | 'code' | 'preview' | 'deploy';

export interface GeneratedFile {
  path: string;
  content: string;
}

export interface TechStack {
  frontend?: string;
  backend?: string;
  database?: string;
  other?: string[];
}

export interface ProjectState {
  sessionId: string | null;
  idea: string;
  prd: string;
  hld: string;
  lld: string;
  uiDesign: string;
  generatedFiles: GeneratedFile[];
  techStack: TechStack;
  previewVisited: boolean;       // unlocks Deploy tab
  activeTab: ProjectTab;
  loading: boolean;
  loadingMessage: string;
  deploymentUrls: { frontend?: string; backend?: string; docker?: string };
  deployLogs: string[];

  setSessionId: (id: string) => void;
  setIdea: (idea: string) => void;
  setPrd: (prd: string) => void;
  setHld: (hld: string) => void;
  setLld: (lld: string) => void;
  setUiDesign: (ui: string) => void;
  setGeneratedFiles: (files: GeneratedFile[]) => void;
  setTechStack: (ts: TechStack) => void;
  setPreviewVisited: (v: boolean) => void;
  applyCascade: (data: {
    prd?: string; hld?: string; lld?: string;
    uiDesign?: string; generatedFiles?: GeneratedFile[];
  }) => void;
  updateFile: (path: string, content: string) => void;
  addFile: (path: string, content?: string) => void;
  deleteFile: (path: string) => void;
  setActiveTab: (tab: ProjectTab) => void;
  setLoading: (loading: boolean, message?: string) => void;
  setDeploymentUrls: (urls: { frontend?: string; backend?: string; docker?: string }) => void;
  addDeployLog: (log: string) => void;
  clearDeployLogs: () => void;
  reset: () => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
  sessionId: null,
  idea: '',
  prd: '',
  hld: '',
  lld: '',
  uiDesign: '',
  generatedFiles: [],
  techStack: {},
  previewVisited: false,
  activeTab: 'idea',
  loading: false,
  loadingMessage: '',
  deploymentUrls: {},
  deployLogs: [],

  setSessionId: (id) => set({ sessionId: id }),
  setIdea: (idea) => set({ idea }),
  setPrd: (prd) => set({ prd }),
  setHld: (hld) => set({ hld }),
  setLld: (lld) => set({ lld }),
  setUiDesign: (uiDesign) => set({ uiDesign }),
  setGeneratedFiles: (generatedFiles) => set({ generatedFiles }),
  setTechStack: (techStack) => set({ techStack }),
  setPreviewVisited: (previewVisited) => set({ previewVisited }),

  applyCascade: (data) =>
    set((s) => ({
      prd: data.prd ?? s.prd,
      hld: data.hld ?? s.hld,
      lld: data.lld ?? s.lld,
      uiDesign: data.uiDesign ?? s.uiDesign,
      generatedFiles: data.generatedFiles ?? s.generatedFiles,
    })),

  updateFile: (path, content) =>
    set((s) => ({
      generatedFiles: s.generatedFiles.map((f) =>
        f.path === path ? { ...f, content } : f,
      ),
    })),
  addFile: (path, content = '') =>
    set((s) => ({
      generatedFiles: [...s.generatedFiles.filter((f) => f.path !== path), { path, content }],
    })),
  deleteFile: (path) =>
    set((s) => ({ generatedFiles: s.generatedFiles.filter((f) => f.path !== path) })),

  setActiveTab: (activeTab) =>
    set((s) => ({
      activeTab,
      // Mark preview as visited when user lands on it
      previewVisited: activeTab === 'preview' ? true : s.previewVisited,
    })),

  setLoading: (loading, message = '') => set({ loading, loadingMessage: message }),
  setDeploymentUrls: (deploymentUrls) => set({ deploymentUrls }),
  addDeployLog: (log) => set((s) => ({ deployLogs: [...s.deployLogs, log] })),
  clearDeployLogs: () => set({ deployLogs: [] }),
  reset: () =>
    set({
      sessionId: null,
      idea: '',
      prd: '',
      hld: '',
      lld: '',
      uiDesign: '',
      generatedFiles: [],
      techStack: {},
      previewVisited: false,
      activeTab: 'idea',
      loading: false,
      loadingMessage: '',
      deploymentUrls: {},
      deployLogs: [],
    }),
}));
