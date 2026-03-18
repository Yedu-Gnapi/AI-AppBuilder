'use client';
import { useState, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useProjectStore } from '@/lib/store';
import { codeApi } from '@/lib/api';
import Loader from '@/components/ui/Loader';
import {
  File, Folder, FolderOpen, Plus, Trash2, Save,
  Download, ChevronRight, ChevronDown, Eye, RefreshCw, Cpu,
} from 'lucide-react';

const MonacoEditor = dynamic(
  () => import('@monaco-editor/react').then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full bg-[#1e1e1e] text-[#858585] text-sm">
        Loading editor...
      </div>
    ),
  },
);

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getLanguage(path: string): string {
  const name = path.split('/').pop() || '';
  if (name === 'Dockerfile') return 'dockerfile';
  if (name.startsWith('.env')) return 'plaintext';
  if (name === 'Makefile') return 'makefile';
  if (name === 'Pipfile') return 'toml';
  const ext = name.split('.').pop()?.toLowerCase() || '';
  const map: Record<string, string> = {
    ts: 'typescript', tsx: 'typescript', js: 'javascript', jsx: 'javascript',
    json: 'json', css: 'css', scss: 'scss', html: 'html',
    md: 'markdown', mdx: 'markdown', py: 'python',
    go: 'go', rs: 'rust', rb: 'ruby', java: 'java', kt: 'kotlin',
    php: 'php', swift: 'swift', c: 'c', cpp: 'cpp', cs: 'csharp',
    yml: 'yaml', yaml: 'yaml', toml: 'toml', sh: 'shell',
    prisma: 'plaintext', sql: 'sql', graphql: 'graphql', proto: 'plaintext',
    vue: 'html', svelte: 'html', astro: 'html',
    tf: 'plaintext', hcl: 'plaintext', env: 'plaintext',
    txt: 'plaintext', lock: 'plaintext',
  };
  return map[ext] || 'plaintext';
}

function getIcon(path: string): string {
  const name = path.split('/').pop() || '';
  if (name === 'Dockerfile') return '🐳';
  if (name === 'Makefile') return '⚙️';
  if (name === 'requirements.txt' || name === 'Pipfile') return '🐍';
  if (name === 'go.mod' || name === 'go.sum') return '🐹';
  if (name === 'Cargo.toml') return '🦀';
  if (name === 'Gemfile') return '💎';
  const ext = name.split('.').pop()?.toLowerCase() || '';
  const map: Record<string, string> = {
    ts: '🔷', tsx: '⚛️', js: '🟡', jsx: '⚛️', json: '📦',
    css: '🎨', scss: '🎨', html: '🌐', md: '📝', py: '🐍',
    go: '🐹', rs: '🦀', rb: '💎', java: '☕', kt: '🟣',
    php: '🐘', vue: '💚', svelte: '🧡', astro: '🟣',
    yml: '⚙️', yaml: '⚙️', sh: '💻', sql: '🗃️', prisma: '🗄️',
    graphql: '🔮', proto: '📡', tf: '🏗️',
  };
  return map[ext] || '📄';
}

// ─── File Tree ────────────────────────────────────────────────────────────────

function buildTree(files: { path: string }[]) {
  const root: Record<string, any> = {};
  for (const f of files) {
    const parts = f.path.split('/');
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!node[parts[i]]) node[parts[i]] = { __isDir: true, __children: {} };
      node = node[parts[i]].__children;
    }
    node[parts[parts.length - 1]] = { __isDir: false, __path: f.path };
  }
  return root;
}

function sortEntries(entries: [string, any][]) {
  return entries.sort(([, a], [, b]) => {
    if (a.__isDir && !b.__isDir) return -1;
    if (!a.__isDir && b.__isDir) return 1;
    return 0;
  });
}

function TreeNode({ name, node, depth, selectedPath, onSelect }: {
  name: string; node: any; depth: number;
  selectedPath: string | null; onSelect: (p: string) => void;
}) {
  const [open, setOpen] = useState(depth < 2);
  const pl = `${8 + depth * 14}px`;

  if (node.__isDir) {
    return (
      <div>
        <div
          onClick={() => setOpen(!open)}
          style={{ paddingLeft: pl }}
          className="flex items-center gap-1.5 py-1 hover:bg-[var(--bg-card-hover)] cursor-pointer rounded text-[var(--text-secondary)] hover:text-white text-xs transition-colors"
        >
          {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          {open
            ? <FolderOpen className="w-3.5 h-3.5 text-yellow-400" />
            : <Folder className="w-3.5 h-3.5 text-yellow-400" />}
          <span>{name}</span>
        </div>
        {open && sortEntries(Object.entries(node.__children)).map(([n, c]) => (
          <TreeNode key={n} name={n} node={c} depth={depth + 1}
            selectedPath={selectedPath} onSelect={onSelect} />
        ))}
      </div>
    );
  }

  const active = selectedPath === node.__path;
  return (
    <div
      onClick={() => onSelect(node.__path)}
      style={{ paddingLeft: `${20 + depth * 14}px` }}
      className={`flex items-center gap-1.5 py-1 cursor-pointer rounded text-xs transition-colors ${
        active
          ? 'bg-[rgba(0,255,136,0.1)] text-[var(--accent-green)]'
          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-white'
      }`}
    >
      <span className="text-sm">{getIcon(node.__path)}</span>
      <span className="truncate">{name}</span>
    </div>
  );
}

// ─── Tech Stack Badge ─────────────────────────────────────────────────────────

function TechStackBadge() {
  const { techStack } = useProjectStore();
  if (!techStack?.frontend && !techStack?.backend) return null;
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-[rgba(0,255,136,0.06)] border-b border-[var(--border)]">
      <Cpu className="w-3 h-3 text-[var(--accent-green)]" />
      <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">Stack:</span>
      {techStack.frontend && (
        <span className="text-[10px] bg-[var(--bg-card)] border border-[var(--border)] text-[var(--accent-green)] px-2 py-0.5 rounded">
          {techStack.frontend}
        </span>
      )}
      {techStack.backend && (
        <span className="text-[10px] bg-[var(--bg-card)] border border-[var(--border)] text-blue-400 px-2 py-0.5 rounded">
          {techStack.backend}
        </span>
      )}
      {techStack.database && (
        <span className="text-[10px] bg-[var(--bg-card)] border border-[var(--border)] text-purple-400 px-2 py-0.5 rounded">
          {techStack.database}
        </span>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CodeTab() {
  const {
    sessionId, generatedFiles, techStack,
    updateFile, addFile, deleteFile, setGeneratedFiles,
    setTechStack, setActiveTab, setLoading,
  } = useProjectStore();

  const [selectedPath, setSelectedPath] = useState<string | null>(
    generatedFiles[0]?.path || null,
  );
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [showNewFile, setShowNewFile] = useState(false);

  const selectedFile = generatedFiles.find(f => f.path === selectedPath);
  const tree = buildTree(generatedFiles);

  const handleChange = useCallback((value: string | undefined) => {
    if (selectedPath && value !== undefined) updateFile(selectedPath, value);
  }, [selectedPath, updateFile]);

  async function handleSave() {
    if (!sessionId || !selectedFile) return;
    setSaving(true);
    try { await codeApi.updateFile(sessionId, selectedFile.path, selectedFile.content); }
    catch { alert('Failed to save'); }
    finally { setSaving(false); }
  }

  async function handleAddFile() {
    if (!newFileName.trim() || !sessionId) return;
    await codeApi.addFile(sessionId, newFileName.trim());
    addFile(newFileName.trim());
    setSelectedPath(newFileName.trim());
    setNewFileName(''); setShowNewFile(false);
  }

  async function handleDelete(path: string) {
    if (!sessionId || !confirm(`Delete ${path}?`)) return;
    await codeApi.deleteFile(sessionId, path);
    deleteFile(path);
    if (selectedPath === path) setSelectedPath(generatedFiles[0]?.path || null);
  }

  async function handleRegenerate() {
    if (!sessionId) return;
    setRegenerating(true);
    setLoading(true, 'Regenerating code from all inputs...');
    try {
      const res = await codeApi.generate(sessionId);
      setGeneratedFiles(res.data.files || []);
      if (res.data.techStack) setTechStack(res.data.techStack);
      setSelectedPath(res.data.files?.[0]?.path || null);
    } catch (e: any) {
      alert(e.response?.data?.error || 'Failed to regenerate code');
    } finally {
      setRegenerating(false);
      setLoading(false);
    }
  }

  async function handleDownload() {
    setDownloading(true);
    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      generatedFiles.forEach(f => zip.file(f.path, f.content));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'project.zip'; a.click();
      URL.revokeObjectURL(url);
    } catch {
      const blob = new Blob([JSON.stringify({ files: generatedFiles }, null, 2)]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'project.json'; a.click();
    } finally { setDownloading(false); }
  }

  if (!generatedFiles.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="text-5xl">⚡</div>
        <h2 className="text-white font-semibold text-xl">No code generated yet</h2>
        <p className="text-[var(--text-secondary)] text-sm text-center max-w-md">
          Go back to the UI Design tab and click "Approve &amp; Generate Code", or regenerate here.
        </p>
        {sessionId && (
          <button
            onClick={handleRegenerate}
            disabled={regenerating}
            className="flex items-center gap-2 bg-[var(--accent-green)] text-black font-semibold px-6 py-2.5 rounded-xl hover:brightness-110 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${regenerating ? 'animate-spin' : ''}`} />
            {regenerating ? 'Generating...' : 'Generate Code Now'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <TechStackBadge />

      <div className="flex flex-1 min-h-0">
        {/* File Explorer */}
        <div className="w-56 border-r border-[var(--border)] bg-[var(--bg-secondary)] flex flex-col flex-shrink-0">
          <div className="flex items-center justify-between px-3 py-2.5 border-b border-[var(--border)]">
            <span className="text-[10px] uppercase tracking-widest text-[var(--text-muted)] font-medium">
              Explorer ({generatedFiles.length} files)
            </span>
            <div className="flex gap-1">
              <button onClick={() => setShowNewFile(!showNewFile)} title="New file"
                className="p-1 hover:bg-[var(--bg-card)] rounded text-[var(--text-muted)] hover:text-white transition-colors">
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button onClick={handleDownload} disabled={downloading} title="Download ZIP"
                className="p-1 hover:bg-[var(--bg-card)] rounded text-[var(--text-muted)] hover:text-white transition-colors">
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {showNewFile && (
            <div className="px-2 py-2 border-b border-[var(--border)]">
              <input
                value={newFileName}
                onChange={e => setNewFileName(e.target.value)}
                placeholder="path/to/file.ext"
                autoFocus
                onKeyDown={e => e.key === 'Enter' && handleAddFile()}
                className="w-full bg-[var(--bg-card)] text-white text-xs px-2 py-1.5 rounded border border-[var(--border)] outline-none focus:border-[var(--accent-green)]"
              />
            </div>
          )}

          <div className="flex-1 overflow-y-auto py-1">
            {sortEntries(Object.entries(tree)).map(([name, node]) => (
              <TreeNode key={name} name={name} node={node} depth={0}
                selectedPath={selectedPath} onSelect={setSelectedPath} />
            ))}
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[var(--bg-secondary)]">
            <div className="flex items-center gap-2">
              {selectedPath && (
                <>
                  <span>{getIcon(selectedPath)}</span>
                  <span className="text-xs text-[var(--text-secondary)] font-mono">{selectedPath}</span>
                  <span className="text-[10px] text-[var(--text-muted)] bg-[var(--bg-card)] px-2 py-0.5 rounded">
                    {getLanguage(selectedPath)}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRegenerate}
                disabled={regenerating}
                title="Regenerate all code"
                className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:border-[var(--border-bright)] hover:text-white transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                Regenerate
              </button>

              {selectedPath && (
                <button onClick={() => handleDelete(selectedPath)} title="Delete file"
                  className="p-1.5 hover:bg-red-500/10 rounded text-[var(--text-muted)] hover:text-red-400 transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}

              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-1.5 text-xs text-[var(--accent-green)] border border-[var(--accent-green)] rounded-lg px-3 py-1.5 hover:bg-[rgba(0,255,136,0.08)] transition-all">
                <Save className="w-3.5 h-3.5" />{saving ? 'Saving...' : 'Save'}
              </button>

              <button onClick={() => setActiveTab('preview')}
                className="flex items-center gap-1.5 text-xs bg-[var(--accent-green)] text-black font-semibold rounded-lg px-3 py-1.5 hover:brightness-110 transition-all">
                <Eye className="w-3.5 h-3.5" />Approve & Preview →
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden">
            {selectedFile ? (
              <MonacoEditor
                height="100%"
                language={getLanguage(selectedFile.path)}
                value={selectedFile.content}
                onChange={handleChange}
                theme="vs-dark"
                options={{
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                  tabSize: 2,
                  automaticLayout: true,
                  padding: { top: 12 },
                  lineNumbers: 'on',
                  folding: true,
                  glyphMargin: false,
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-[var(--text-muted)] text-sm">
                Select a file to edit
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
