'use client';
import { useParams } from 'next/navigation';
import { useProjectStore } from '@/lib/store';
import { useSession } from '@/hooks/useSession';
import TabBar from '@/components/ui/TabBar';
import IdeaTab from '@/components/ui/IdeaTab';
import PrdTab from '@/components/ui/PrdTab';
import DesignTab from '@/components/ui/DesignTab';
import UIDesignTab from '@/components/ui/UIDesignTab';
import CodeTab from '@/components/editor/CodeTab';
import PreviewTab from '@/components/preview/PreviewTab';
import DeployTab from '@/components/deploy/DeployTab';
import Loader from '@/components/ui/Loader';
import { Zap, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ProjectPage() {
  const params = useParams();
  const sessionId = params.id as string;
  const { activeTab, idea, loading, loadingMessage } = useProjectStore();
  const { hydrating } = useSession(sessionId);

  const renderTab = () => {
    switch (activeTab) {
      case 'idea':    return <IdeaTab />;
      case 'prd':     return <PrdTab />;
      case 'design':  return <DesignTab />;
      case 'ui':      return <UIDesignTab />;
      case 'code':    return <CodeTab />;
      case 'preview': return <PreviewTab />;
      case 'deploy':  return <DeployTab />;
      default:        return <IdeaTab />;
    }
  };

  if (hydrating) {
    return (
      <div className="flex items-center justify-center h-screen bg-[var(--bg-primary)]">
        <Loader message="Restoring session..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[var(--bg-primary)]">
      <header className="border-b border-[var(--border)] bg-[var(--bg-secondary)] px-4 py-3 flex items-center gap-4 flex-shrink-0">
        <Link href="/" className="flex items-center gap-2 text-[var(--text-muted)] hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-[var(--accent-green)] flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-black" />
          </div>
          <span className="font-semibold text-white text-sm">AI App Builder</span>
        </div>
        <div className="w-px h-5 bg-[var(--border)]" />
        <p className="text-[var(--text-muted)] text-sm truncate max-w-md">
          {idea || `Session: ${sessionId?.slice(0, 8)}...`}
        </p>
        {loading && (
          <div className="ml-auto flex items-center gap-2 text-[var(--accent-green)] text-xs">
            <span className="w-3.5 h-3.5 border-2 border-[rgba(0,255,136,0.3)] border-t-[var(--accent-green)] rounded-full animate-spin" />
            {loadingMessage}
          </div>
        )}
      </header>

      <TabBar />

      <div className="flex-1 overflow-hidden">
        {renderTab()}
      </div>
    </div>
  );
}
