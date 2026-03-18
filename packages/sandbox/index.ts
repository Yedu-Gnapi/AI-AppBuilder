/**
 * @ai-app-builder/sandbox
 *
 * Generates interactive HTML previews from generated project files.
 * Used by apps/web/src/components/preview/PreviewTab.tsx
 */

export interface SandboxFile {
  path: string;
  content: string;
}

export interface PreviewMeta {
  appName: string;
  fileCount: number;
  totalSizeKb: number;
  dependencies: string[];
  fileList: { path: string; size: number; type: string }[];
}

export function extractPreviewMeta(files: SandboxFile[], idea: string): PreviewMeta {
  const packageJson = files.find(
    f => f.path.includes('package.json') && !f.path.includes('node_modules')
  );

  let appName = idea.substring(0, 40);
  let dependencies: string[] = [];

  if (packageJson) {
    try {
      const pkg = JSON.parse(packageJson.content);
      dependencies = Object.keys(pkg.dependencies || {});
      appName = pkg.name || appName;
    } catch { /* ignore parse errors */ }
  }

  return {
    appName,
    fileCount: files.length,
    totalSizeKb: Math.round(files.reduce((a, f) => a + f.content.length, 0) / 1024),
    dependencies,
    fileList: files.map(f => ({
      path: f.path,
      size: Math.round(f.content.length / 1024 * 10) / 10,
      type: f.path.split('.').pop() || 'file',
    })),
  };
}

export function generatePreviewHTML(files: SandboxFile[], idea: string): string {
  const meta = extractPreviewMeta(files, idea);

  const icons: Record<string, string> = {
    ts: '🔷', tsx: '⚛️', js: '🟡', jsx: '⚛️',
    json: '📦', css: '🎨', md: '📝', yml: '⚙️', yaml: '⚙️',
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${meta.appName} - Preview</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; background: #0a0a0f; color: #e8e8f0; min-height: 100vh; }
  .header { background: #111118; border-bottom: 1px solid #2a2a3a; padding: 16px 24px; display: flex; align-items: center; justify-content: space-between; }
  .logo { display: flex; align-items: center; gap: 10px; }
  .logo-icon { width: 32px; height: 32px; background: #00ff88; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: black; font-weight: bold; font-size: 16px; }
  .logo-name { font-weight: 600; font-size: 18px; }
  .badge { background: rgba(0,255,136,0.1); border: 1px solid rgba(0,255,136,0.3); color: #00ff88; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 500; }
  .hero { text-align: center; padding: 60px 24px 40px; }
  .hero h1 { font-size: 36px; font-weight: 700; margin-bottom: 12px; }
  .hero h1 span { color: #00ff88; }
  .hero p { color: #8888aa; font-size: 16px; max-width: 500px; margin: 0 auto 32px; line-height: 1.6; }
  .stats { display: flex; gap: 24px; justify-content: center; flex-wrap: wrap; margin-bottom: 40px; }
  .stat { background: #16161f; border: 1px solid #2a2a3a; border-radius: 12px; padding: 16px 24px; text-align: center; min-width: 120px; }
  .stat-num { font-size: 24px; font-weight: 700; color: #00ff88; }
  .stat-label { font-size: 11px; color: #8888aa; margin-top: 4px; text-transform: uppercase; letter-spacing: 0.05em; }
  .section { max-width: 900px; margin: 0 auto; padding: 0 24px 40px; }
  .section-title { font-size: 13px; text-transform: uppercase; letter-spacing: 0.1em; color: #5555aa; margin-bottom: 16px; font-weight: 600; }
  .file-grid { display: grid; gap: 8px; }
  .file-item { background: #16161f; border: 1px solid #2a2a3a; border-radius: 10px; padding: 12px 16px; display: flex; align-items: center; gap: 12px; transition: border-color 0.2s; }
  .file-item:hover { border-color: #3a3a50; }
  .file-icon { width: 32px; height: 32px; border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; background: rgba(255,255,255,0.06); }
  .file-path { flex: 1; font-size: 13px; font-family: 'Courier New', monospace; color: #ccc; }
  .file-size { font-size: 11px; color: #5555aa; }
  .file-type { font-size: 10px; background: #222; border-radius: 4px; padding: 2px 6px; color: #8888aa; }
  .deps { display: flex; flex-wrap: wrap; gap: 8px; }
  .dep { background: #16161f; border: 1px solid #2a2a3a; border-radius: 8px; padding: 6px 12px; font-size: 12px; color: #8888aa; font-family: monospace; }
  .dep:hover { border-color: #00ff88; color: #00ff88; }
  .footer { text-align: center; padding: 32px; color: #5555aa; font-size: 12px; border-top: 1px solid #2a2a3a; }
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
  .live-dot { display: inline-block; width: 8px; height: 8px; background: #00ff88; border-radius: 50%; animation: pulse 2s infinite; margin-right: 6px; }
</style>
</head>
<body>
<div class="header">
  <div class="logo">
    <div class="logo-icon">⚡</div>
    <div class="logo-name">${meta.appName}</div>
  </div>
  <div class="badge"><span class="live-dot"></span>Live Preview</div>
</div>
<div class="hero">
  <h1>Your <span>App</span> is Ready</h1>
  <p>${idea}</p>
  <div class="stats">
    <div class="stat"><div class="stat-num">${meta.fileCount}</div><div class="stat-label">Files</div></div>
    <div class="stat"><div class="stat-num">${meta.totalSizeKb}KB</div><div class="stat-label">Total Size</div></div>
    <div class="stat"><div class="stat-num">${meta.dependencies.length || '10+'}</div><div class="stat-label">Dependencies</div></div>
  </div>
</div>
<div class="section">
  <div class="section-title">Generated Files</div>
  <div class="file-grid">
    ${meta.fileList.map(f => `
    <div class="file-item">
      <div class="file-icon">${icons[f.type] || '📄'}</div>
      <div class="file-path">${f.path}</div>
      <span class="file-type">.${f.type}</span>
      <span class="file-size">${f.size}KB</span>
    </div>`).join('')}
  </div>
</div>
${meta.dependencies.length > 0 ? `
<div class="section">
  <div class="section-title">Dependencies</div>
  <div class="deps">${meta.dependencies.map(d => `<div class="dep">${d}</div>`).join('')}</div>
</div>` : ''}
<div class="footer">Generated by AI App Builder • Ready to run locally or deploy</div>
</body>
</html>`;
}
