'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ideaApi } from '@/lib/api';
import { useProjectStore } from '@/lib/store';
import { Sparkles, Zap, Code2, Rocket, ArrowRight, Github } from 'lucide-react';

const EXAMPLE_IDEAS = [
  'A task management app with AI-powered prioritization and team collaboration',
  'An e-commerce platform for handmade crafts with payment integration',
  'A real-time chat application with AI translation and file sharing',
  'A fitness tracking app with workout plans and nutrition logging',
];

export default function HomePage() {
  const router = useRouter();
  const [idea, setIdea] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { setSessionId, setIdea: storeSetIdea, setActiveTab } = useProjectStore();

  async function handleGenerate() {
    if (!idea.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await ideaApi.create(idea.trim());
      const { sessionId } = res.data;
      setSessionId(sessionId);
      storeSetIdea(idea.trim());
      setActiveTab('prd');
      router.push(`/project/${sessionId}`);
    } catch (e: any) {
      setError(e.response?.data?.error || 'Failed to create project. Is the API running?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid-bg flex flex-col">
      {/* Header */}
      <header className="border-b border-[var(--border)] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[var(--accent-green)] flex items-center justify-center">
            <Zap className="w-4 h-4 text-black" />
          </div>
          <span className="font-semibold text-white text-lg tracking-tight">AI App Builder</span>
        </div>
        <a
          href="https://github.com"
          target="_blank"
          className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-white transition-colors text-sm"
        >
          <Github className="w-4 h-4" />
          <span>GitHub</span>
        </a>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        {/* Badge */}
        <div className="flex items-center gap-2 bg-[rgba(0,255,136,0.08)] border border-[rgba(0,255,136,0.2)] rounded-full px-4 py-1.5 mb-8">
          <Sparkles className="w-3.5 h-3.5 text-[var(--accent-green)]" />
          <span className="text-[var(--accent-green)] text-xs font-medium tracking-wide uppercase">
            Powered by Groq + LLaMA 3
          </span>
        </div>

        <h1 className="text-4xl md:text-6xl font-bold text-center text-white leading-tight mb-4 max-w-3xl">
          Turn your idea into a{' '}
          <span className="text-[var(--accent-green)] text-glow-green">full-stack app</span>
        </h1>
        <p className="text-[var(--text-secondary)] text-lg text-center mb-12 max-w-xl">
          Describe your app idea. AI will generate a PRD, system design, UI design, and complete source code — ready to deploy.
        </p>

        {/* Input Box */}
        <div className="w-full max-w-2xl">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-5 shadow-2xl">
            <label className="block text-xs text-[var(--text-muted)] font-medium uppercase tracking-widest mb-3">
              What do you want to build?
            </label>
            <textarea
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="e.g. A SaaS tool that helps developers track API usage across multiple projects with billing..."
              rows={4}
              className="w-full bg-transparent text-white placeholder-[var(--text-muted)] text-base resize-none outline-none leading-relaxed"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate();
              }}
            />
            {error && (
              <p className="text-red-400 text-sm mt-2 bg-red-400/10 rounded-lg px-3 py-2">{error}</p>
            )}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-[var(--text-muted)] text-xs">⌘ + Enter to generate</span>
              <button
                onClick={handleGenerate}
                disabled={loading || !idea.trim()}
                className="flex items-center gap-2 bg-[var(--accent-green)] text-black font-semibold px-6 py-2.5 rounded-xl hover:brightness-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Examples */}
          <div className="mt-5">
            <p className="text-[var(--text-muted)] text-xs mb-3 text-center">Try an example:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {EXAMPLE_IDEAS.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => setIdea(ex)}
                  className="text-left text-xs text-[var(--text-secondary)] bg-[var(--bg-card)] border border-[var(--border)] rounded-lg px-3 py-2.5 hover:border-[var(--accent-green)] hover:text-white transition-all"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pipeline Steps */}
        <div className="mt-20 flex flex-col md:flex-row items-center gap-3 md:gap-0">
          {[
            { icon: '💡', label: 'Idea Input' },
            { icon: '📋', label: 'PRD' },
            { icon: '🏗️', label: 'System Design' },
            { icon: '🎨', label: 'UI Design' },
            { icon: '⚡', label: 'Code Gen' },
            { icon: '👁️', label: 'Preview' },
            { icon: '🚀', label: 'Deploy' },
          ].map((step, i, arr) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex flex-col items-center gap-1">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-card)] border border-[var(--border)] flex items-center justify-center text-lg hover:border-[var(--accent-green)] transition-colors cursor-default">
                  {step.icon}
                </div>
                <span className="text-[10px] text-[var(--text-muted)] font-medium">{step.label}</span>
              </div>
              {i < arr.length - 1 && (
                <ArrowRight className="w-4 h-4 text-[var(--border-bright)] hidden md:block mb-4" />
              )}
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-4 px-6 text-center">
        <p className="text-[var(--text-muted)] text-xs">
          AI App Builder • Full-stack code generation pipeline
        </p>
      </footer>
    </div>
  );
}
