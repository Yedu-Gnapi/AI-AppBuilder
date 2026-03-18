import { useProjectStore } from '@/lib/store';
import { prdApi, designApi, uiApi, codeApi } from '@/lib/api';

/**
 * useGenerate — orchestrates the full AI generation pipeline.
 * Each step calls the API, updates the store, and advances the tab.
 */
export function useGenerate() {
  const {
    sessionId,
    setPrd, setHld, setLld, setUiDesign, setGeneratedFiles, setTechStack,
    applyCascade,
    setActiveTab, setLoading,
  } = useProjectStore();

  async function generatePRD() {
    if (!sessionId) return;
    setLoading(true, 'Generating PRD with AI...');
    try {
      const res = await prdApi.generate(sessionId);
      setPrd(res.data.prd);
      return res.data.prd;
    } finally {
      setLoading(false);
    }
  }

  async function generateDesign() {
    if (!sessionId) return;
    setLoading(true, 'Generating System Design...');
    try {
      const res = await designApi.generate(sessionId);
      setHld(res.data.hld);
      setLld(res.data.lld);
      setActiveTab('design');
      return res.data;
    } finally {
      setLoading(false);
    }
  }

  async function generateUI() {
    if (!sessionId) return;
    setLoading(true, 'Generating UI Design...');
    try {
      const res = await uiApi.generate(sessionId);
      setUiDesign(res.data.uiDesign);
      setActiveTab('ui');
      return res.data.uiDesign;
    } finally {
      setLoading(false);
    }
  }

  async function generateCode() {
    if (!sessionId) return;
    setLoading(true, 'Generating project code from all inputs...');
    try {
      const res = await codeApi.generate(sessionId);
      setGeneratedFiles(res.data.files || []);
      if (res.data.techStack) setTechStack(res.data.techStack);
      setActiveTab('code');
      return res.data.files;
    } finally {
      setLoading(false);
    }
  }

  return { generatePRD, generateDesign, generateUI, generateCode };
}
