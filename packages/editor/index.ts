/**
 * @ai-app-builder/editor
 *
 * Monaco editor configuration, language detection, and
 * file-tree utilities used by apps/web/src/components/editor/CodeTab.tsx
 */

// ─── Language Detection ───────────────────────────────────────────────────────

export const EXTENSION_LANGUAGE_MAP: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  json: 'json',
  css: 'css',
  scss: 'scss',
  html: 'html',
  md: 'markdown',
  mdx: 'markdown',
  py: 'python',
  yml: 'yaml',
  yaml: 'yaml',
  sh: 'shell',
  bash: 'shell',
  env: 'plaintext',
  prisma: 'prisma',
  dockerfile: 'dockerfile',
  toml: 'toml',
  xml: 'xml',
  sql: 'sql',
  graphql: 'graphql',
  gql: 'graphql',
};

export function getLanguageFromPath(filePath: string): string {
  const filename = filePath.split('/').pop() || '';

  // Special full-filename matches
  if (filename === 'Dockerfile') return 'dockerfile';
  if (filename === '.env' || filename.startsWith('.env.')) return 'plaintext';

  const ext = filename.split('.').pop()?.toLowerCase() || '';
  return EXTENSION_LANGUAGE_MAP[ext] || 'plaintext';
}

// ─── File Icon Map ────────────────────────────────────────────────────────────

export const FILE_ICONS: Record<string, string> = {
  ts: '🔷', tsx: '⚛️', js: '🟡', jsx: '⚛️',
  json: '📦', css: '🎨', scss: '🎨', html: '🌐',
  md: '📝', mdx: '📝', py: '🐍', yml: '⚙️',
  yaml: '⚙️', sh: '💻', env: '🔑', prisma: '🗄️',
  dockerfile: '🐳', sql: '🗃️', graphql: '◈',
};

export function getFileIcon(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase() || '';
  const filename = filePath.split('/').pop() || '';
  if (filename === 'Dockerfile') return '🐳';
  return FILE_ICONS[ext] || '📄';
}

// ─── Monaco Default Options ───────────────────────────────────────────────────

export const MONACO_DEFAULT_OPTIONS = {
  fontSize: 13,
  fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
  fontLigatures: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  lineNumbers: 'on' as const,
  glyphMargin: false,
  folding: true,
  wordWrap: 'on' as const,
  tabSize: 2,
  automaticLayout: true,
  padding: { top: 12, bottom: 12 },
  smoothScrolling: true,
  cursorBlinking: 'smooth' as const,
  renderLineHighlight: 'line' as const,
  bracketPairColorization: { enabled: true },
  formatOnPaste: true,
  formatOnType: true,
};

// ─── File Tree Builder ────────────────────────────────────────────────────────

export interface FileNode {
  name: string;
  path: string;
  isDir: boolean;
  children?: FileNode[];
}

export function buildFileTree(files: { path: string }[]): FileNode[] {
  const root: Record<string, any> = {};

  for (const file of files) {
    const parts = file.path.split('/');
    let node = root;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!node[parts[i]]) node[parts[i]] = { __isDir: true, __children: {} };
      node = node[parts[i]].__children;
    }
    const filename = parts[parts.length - 1];
    node[filename] = { __isDir: false, __path: file.path };
  }

  function toNodes(obj: Record<string, any>): FileNode[] {
    return Object.entries(obj)
      .sort(([, a]: any, [, b]: any) => {
        if (a.__isDir && !b.__isDir) return -1;
        if (!a.__isDir && b.__isDir) return 1;
        return 0;
      })
      .map(([name, value]: any) => {
        if (value.__isDir) {
          return { name, path: '', isDir: true, children: toNodes(value.__children) };
        }
        return { name, path: value.__path, isDir: false };
      });
  }

  return toNodes(root);
}

// ─── ZIP Builder ─────────────────────────────────────────────────────────────

export async function buildProjectZip(files: { path: string; content: string }[]): Promise<Blob> {
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.path, file.content);
  }
  return zip.generateAsync({ type: 'blob' });
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
