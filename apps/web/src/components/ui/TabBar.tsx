'use client';
import { ProjectTab, useProjectStore } from '@/lib/store';
import { CheckCircle2, Loader2, Lock } from 'lucide-react';

const TABS: { id: ProjectTab; label: string; icon: string }[] = [
  { id: 'idea',    label: 'Idea',          icon: '💡' },
  { id: 'prd',     label: 'PRD',           icon: '📋' },
  { id: 'design',  label: 'System Design', icon: '🏗️' },
  { id: 'ui',      label: 'UI Design',     icon: '🎨' },
  { id: 'code',    label: 'Code',          icon: '⚡' },
  { id: 'preview', label: 'Preview',       icon: '👁️' },
  { id: 'deploy',  label: 'Deploy',        icon: '🚀' },
];

const TAB_ORDER: ProjectTab[] = ['idea','prd','design','ui','code','preview','deploy'];

export default function TabBar() {
  const {
    activeTab, setActiveTab,
    prd, hld, uiDesign, generatedFiles,
    sessionId, previewVisited, loading,
  } = useProjectStore();

  /**
   * A tab is "completed" when its content has been generated/approved.
   * preview is completed once the user has visited it (it auto-shows content).
   * deploy is never "completed" in the same sense — it's the final action.
   */
  function isCompleted(tab: ProjectTab): boolean {
    switch (tab) {
      case 'idea':    return !!sessionId;
      case 'prd':     return !!prd;
      case 'design':  return !!hld;
      case 'ui':      return !!uiDesign;
      case 'code':    return generatedFiles.length > 0;
      case 'preview': return previewVisited;
      case 'deploy':  return false; // never "completed", always actionable once accessible
      default:        return false;
    }
  }

  /**
   * A tab is accessible if ALL previous tabs in the pipeline are completed.
   * idea  → always accessible
   * prd   → idea completed (session exists)
   * design→ prd completed
   * ui    → design completed
   * code  → ui completed
   * preview → code completed
   * deploy  → preview visited (user has seen the code in preview)
   */
  function isAccessible(tab: ProjectTab): boolean {
    const idx = TAB_ORDER.indexOf(tab);
    if (idx === 0) return true;
    // Every tab needs the previous one completed
    return isCompleted(TAB_ORDER[idx - 1]);
  }

  return (
    <div className="border-b border-[var(--border)] bg-[var(--bg-secondary)]">
      <div className="flex overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        {TABS.map((tab, i) => {
          const active    = activeTab === tab.id;
          const completed = isCompleted(tab.id);
          const accessible = isAccessible(tab.id);

          return (
            <button
              key={tab.id}
              onClick={() => accessible && setActiveTab(tab.id)}
              disabled={!accessible}
              title={!accessible ? `Complete the previous step first` : undefined}
              className={[
                'relative flex items-center gap-2 px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-all border-b-2 select-none',
                active
                  ? 'border-[var(--accent-green)] text-[var(--accent-green)] bg-[rgba(0,255,136,0.04)]'
                  : completed
                    ? 'border-transparent text-[var(--text-secondary)] hover:text-white hover:border-[var(--border-bright)] cursor-pointer'
                    : accessible
                      ? 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)] cursor-pointer'
                      : 'border-transparent text-[var(--text-muted)] opacity-35 cursor-not-allowed',
              ].join(' ')}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>

              {/* Completed checkmark */}
              {completed && !active && (
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-green)] opacity-70" />
              )}

              {/* Spinner when this tab is active and loading */}
              {active && loading && (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              )}

              {/* Lock icon for inaccessible tabs */}
              {!accessible && (
                <Lock className="w-3 h-3 opacity-50" />
              )}

              {/* Step number badge */}
              <span className={[
                'absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center',
                active
                  ? 'bg-[var(--accent-green)] text-black'
                  : completed
                    ? 'bg-[var(--accent-green)] text-black opacity-60'
                    : 'bg-[var(--border)] text-[var(--text-muted)]',
              ].join(' ')}>
                {i + 1}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
