import { useEffect, useState } from 'react';
import { useProjectStore } from '@/lib/store';
import { codeApi } from '@/lib/api';

/**
 * Hydrates the Zustand store from the backend session on page load.
 */
export function useSession(sessionId: string) {
  const [hydrating, setHydrating] = useState(true);
  const {
    setSessionId, setIdea, setPrd, setHld, setLld,
    setUiDesign, setGeneratedFiles, setTechStack,
  } = useProjectStore();

  useEffect(() => {
    if (!sessionId) { setHydrating(false); return; }

    codeApi.getSession(sessionId)
      .then((res) => {
        const s = res.data.session;
        if (!s) return;
        setSessionId(s.id);
        if (s.idea) setIdea(s.idea);
        if (s.prd) setPrd(s.prd);
        if (s.hld) setHld(s.hld);
        if (s.lld) setLld(s.lld);
        if (s.uiDesign) setUiDesign(s.uiDesign);
        if (s.generatedFiles?.length) setGeneratedFiles(s.generatedFiles);
      })
      .catch(() => { /* session may be new */ })
      .finally(() => setHydrating(false));
  }, [sessionId]);

  return { hydrating };
}
