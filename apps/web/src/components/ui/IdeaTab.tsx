'use client';
import { useProjectStore } from '@/lib/store';
import { Zap, ArrowRight } from 'lucide-react';

export default function IdeaTab() {
  const { idea, prd, setActiveTab } = useProjectStore();

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 rounded-2xl bg-[rgba(0,255,136,0.1)] border border-[rgba(0,255,136,0.2)] flex items-center justify-center mb-6">
        <Zap className="w-8 h-8 text-[var(--accent-green)]" />
      </div>
      <h2 className="text-white font-bold text-2xl mb-3">Your App Idea</h2>
      <div className="max-w-2xl w-full bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-6 mb-6">
        <p className="text-white text-lg leading-relaxed">{idea}</p>
      </div>
      <div className="flex items-center gap-4">
        {prd ? (
          <button
            onClick={() => setActiveTab('prd')}
            className="flex items-center gap-2 bg-[var(--accent-green)] text-black font-semibold px-6 py-2.5 rounded-xl hover:brightness-110 transition-all"
          >
            View PRD <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => setActiveTab('prd')}
            className="flex items-center gap-2 bg-[var(--accent-green)] text-black font-semibold px-6 py-2.5 rounded-xl hover:brightness-110 transition-all"
          >
            Generate PRD <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
