'use client';
import { useState } from 'react';
import { useProjectStore } from '@/lib/store';
import { useDeploy } from '@/hooks/useDeploy';
import {
  ExternalLink, Terminal, CheckCircle2, Loader2,
  Globe, Server, Container, ArrowLeft, Package,
} from 'lucide-react';

type Platform = 'vercel' | 'render' | 'docker';

const PLATFORMS: {
  id: Platform; name: string; description: string;
  icon: string; color: string; bg: string;
  border: string; hoverBorder: string; tag: string; tagColor: string;
}[] = [
  {
    id: 'vercel',
    name: 'Vercel',
    description: 'Deploy frontend to Vercel\'s global edge network. Best for Next.js / React apps.',
    icon: '▲',
    color: 'text-white',
    bg: 'bg-white/10',
    border: 'border-white/20',
    hoverBorder: 'hover:border-white/40',
    tag: 'Frontend',
    tagColor: 'text-blue-400 bg-blue-400/10 border border-blue-400/20',
  },
  {
    id: 'render',
    name: 'Render',
    description: 'Deploy backend services to Render with auto-scaling and zero downtime deploys.',
    icon: '⬡',
    color: 'text-purple-400',
    bg: 'bg-purple-400/10',
    border: 'border-purple-400/20',
    hoverBorder: 'hover:border-purple-400/40',
    tag: 'Backend',
    tagColor: 'text-purple-400 bg-purple-400/10 border border-purple-400/20',
  },
  {
    id: 'docker',
    name: 'Docker',
    description: 'Full-stack container deployment via docker-compose. Runs locally or on any VPS.',
    icon: '🐳',
    color: 'text-cyan-400',
    bg: 'bg-cyan-400/10',
    border: 'border-cyan-400/20',
    hoverBorder: 'hover:border-cyan-400/40',
    tag: 'Full Stack',
    tagColor: 'text-cyan-400 bg-cyan-400/10 border border-cyan-400/20',
  },
];

export default function DeployTab() {
  const { deploymentUrls, deployLogs, generatedFiles, techStack, setActiveTab } = useProjectStore();
  const { deploy } = useDeploy();
  const [deploying, setDeploying] = useState<Platform | null>(null);
  const [deployed, setDeployed] = useState<Partial<Record<Platform, boolean>>>({});

  async function handleDeploy(platform: Platform) {
    setDeploying(platform);
    try {
      await deploy(platform);
      setDeployed(prev => ({ ...prev, [platform]: true }));
    } catch (e: any) {
      alert(e?.response?.data?.error || 'Deployment failed. Check your configuration.');
    } finally {
      setDeploying(null);
    }
  }

  async function handleDownloadZip() {
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      generatedFiles.forEach(f => zip.file(f.path, f.content));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'generated-project.zip'; a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to create ZIP');
    }
  }

  const anyDeployed = Object.values(deployed).some(Boolean);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="p-6 max-w-4xl mx-auto w-full">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-white font-bold text-xl mb-1">Deploy Your Application</h2>
            <p className="text-[var(--text-secondary)] text-sm">
              Choose a platform to publish your generated app
              {techStack?.frontend && (
                <span className="ml-2 text-[var(--accent-green)]">
                  ({[techStack.frontend, techStack.backend].filter(Boolean).join(' + ')})
                </span>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('preview')}
              className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:text-white transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Preview
            </button>
            <button
              onClick={handleDownloadZip}
              className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:text-[var(--accent-green)] hover:border-[rgba(0,255,136,0.3)] transition-all"
            >
              <Package className="w-3.5 h-3.5" /> Download ZIP
            </button>
          </div>
        </div>

        {/* File summary bar */}
        {generatedFiles.length > 0 && (
          <div className="mb-6 bg-[var(--bg-card)] border border-[var(--border)] rounded-xl px-5 py-3 flex items-center gap-6 flex-wrap">
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-2">
              <span className="text-[var(--accent-green)] font-semibold text-sm">{generatedFiles.length}</span> files generated
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              <span className="text-white font-semibold">{Math.round(generatedFiles.reduce((a, f) => a + f.content.length, 0) / 1024)}KB</span> total
            </div>
            {techStack?.frontend && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="px-2 py-0.5 rounded bg-blue-400/10 text-blue-400 border border-blue-400/20">{techStack.frontend}</span>
                {techStack.backend && <span className="px-2 py-0.5 rounded bg-purple-400/10 text-purple-400 border border-purple-400/20">{techStack.backend}</span>}
                {techStack.database && <span className="px-2 py-0.5 rounded bg-amber-400/10 text-amber-400 border border-amber-400/20">{techStack.database}</span>}
              </div>
            )}
          </div>
        )}

        {/* Platform Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {PLATFORMS.map((p) => (
            <div
              key={p.id}
              className={`bg-[var(--bg-card)] border ${p.border} ${p.hoverBorder} rounded-2xl p-5 transition-all flex flex-col`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`w-11 h-11 ${p.bg} rounded-xl flex items-center justify-center text-2xl`}>
                  {p.icon}
                </div>
                <span className={`text-xs font-medium px-2.5 py-1 rounded-lg ${p.tagColor}`}>
                  {p.tag}
                </span>
              </div>

              <h3 className={`font-semibold text-lg mb-2 ${p.color}`}>{p.name}</h3>
              <p className="text-[var(--text-muted)] text-xs leading-relaxed mb-5 flex-1">
                {p.description}
              </p>

              {deployed[p.id] && deploymentUrls[p.id] ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[var(--accent-green)] text-sm font-medium">
                    <CheckCircle2 className="w-4 h-4" /> Deployed Successfully!
                  </div>
                  <a
                    href={deploymentUrls[p.id]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs text-blue-400 hover:underline truncate"
                  >
                    <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    {deploymentUrls[p.id]}
                  </a>
                  <button
                    onClick={() => handleDeploy(p.id)}
                    disabled={!!deploying}
                    className="w-full text-xs py-2 rounded-xl border border-[var(--border)] text-[var(--text-muted)] hover:text-white transition-all disabled:opacity-40"
                  >
                    Redeploy
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => handleDeploy(p.id)}
                  disabled={!!deploying}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm transition-all
                    ${deploying === p.id
                      ? 'bg-[var(--bg-secondary)] text-[var(--text-muted)] cursor-wait'
                      : `${p.bg} ${p.color} border ${p.border} hover:brightness-125`}
                    disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {deploying === p.id
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Deploying…</>
                    : <>Deploy to {p.name} →</>}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Deployment Logs */}
        {deployLogs.length > 0 && (
          <div className="bg-[#050508] border border-[var(--border)] rounded-xl overflow-hidden mb-6">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[var(--border)] bg-[var(--bg-secondary)]">
              <Terminal className="w-4 h-4 text-[var(--text-muted)]" />
              <span className="text-xs text-[var(--text-muted)] font-medium uppercase tracking-wider">
                Deployment Logs
              </span>
              {deploying && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--accent-green)] ml-auto" />
              )}
            </div>
            <div className="p-4 font-mono space-y-1.5 max-h-64 overflow-y-auto">
              {deployLogs.map((log, i) => (
                <div key={i} className="text-[var(--text-secondary)] text-xs leading-relaxed flex gap-3">
                  <span className="text-[var(--text-muted)] select-none">[{String(i + 1).padStart(2, '0')}]</span>
                  <span>{log}</span>
                </div>
              ))}
              {deploying && (
                <div className="flex items-center gap-2 text-[var(--accent-green)] text-xs mt-1">
                  <span className="blink">▊</span>
                  <span>Processing…</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Live URLs summary */}
        {anyDeployed && (
          <div className="bg-[rgba(0,255,136,0.04)] border border-[rgba(0,255,136,0.2)] rounded-xl p-5">
            <h3 className="text-[var(--accent-green)] font-semibold mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Your App is Live!
            </h3>
            <div className="space-y-3">
              {deploymentUrls.frontend && (
                <div className="flex items-center gap-3">
                  <Globe className="w-4 h-4 text-blue-400 flex-shrink-0" />
                  <span className="text-[var(--text-muted)] text-xs w-20">Frontend:</span>
                  <a
                    href={deploymentUrls.frontend}
                    target="_blank"
                    className="text-blue-400 text-xs hover:underline"
                  >
                    {deploymentUrls.frontend}
                  </a>
                </div>
              )}
              {deploymentUrls.backend && (
                <div className="flex items-center gap-3">
                  <Server className="w-4 h-4 text-purple-400 flex-shrink-0" />
                  <span className="text-[var(--text-muted)] text-xs w-20">Backend:</span>
                  <a
                    href={deploymentUrls.backend}
                    target="_blank"
                    className="text-purple-400 text-xs hover:underline"
                  >
                    {deploymentUrls.backend}
                  </a>
                </div>
              )}
              {deploymentUrls.docker && (
                <div className="flex items-center gap-3">
                  <Container className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                  <span className="text-[var(--text-muted)] text-xs w-20">Docker:</span>
                  <span className="text-cyan-400 text-xs">{deploymentUrls.docker}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
