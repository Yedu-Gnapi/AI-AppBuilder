'use client';
import { useState, useEffect, useRef } from 'react';
import { useProjectStore } from '@/lib/store';
import { Download, Monitor, Smartphone, Tablet, RefreshCw, Rocket, Wand2 } from 'lucide-react';

// ─── AI-powered preview generator ────────────────────────────────────────────

async function generateAIPreview(
  files: { path: string; content: string }[],
  idea: string,
  uiDesign: string,
  techStack: any,
): Promise<string> {
  // Find the main page/entry-point content to show
  const priorityPaths = [
    'frontend/app/page.tsx', 'frontend/pages/index.tsx', 'frontend/src/App.tsx',
    'frontend/src/App.vue', 'frontend/index.html', 'src/App.tsx', 'src/App.vue',
    'app/page.tsx', 'pages/index.tsx', 'index.html',
  ];
  const mainFile = files.find(f => priorityPaths.some(p => f.path.endsWith(p)))
    || files.find(f => f.path.match(/\.(tsx|jsx|vue|html)$/) && !f.path.includes('layout'))
    || files[0];

  const cssFile = files.find(f => f.path.match(/globals\.css|index\.css|main\.css|App\.css/));

  // Collect up to 3 page files for context
  const pageFiles = files
    .filter(f => f.path.match(/page\.|pages\/|views\//) && f.path.match(/\.(tsx|jsx|vue|html)$/))
    .slice(0, 3);

  const contextSnippet = [
    mainFile ? `\n// MAIN PAGE (${mainFile.path}):\n${mainFile.content.substring(0, 3000)}` : '',
    cssFile ? `\n// CSS (${cssFile.path}):\n${cssFile.content.substring(0, 1000)}` : '',
    ...pageFiles.filter(f => f !== mainFile).map(f =>
      `\n// PAGE (${f.path}):\n${f.content.substring(0, 1000)}`
    ),
  ].join('\n');

  const prompt = `You are a UI renderer. Based on the generated app code below, create a REALISTIC interactive HTML preview that:
1. Visually represents the actual app UI from the code
2. Uses the same color scheme, layout, and component structure as the code
3. Renders real navigation, pages, forms, and components that look functional
4. Is a single self-contained HTML file with inline CSS and vanilla JS
5. Shows the main landing/dashboard page with sidebar/nav if present
6. Includes clickable navigation between sections (use JS to show/hide sections)
7. Makes buttons and forms look interactive (hover states, click feedback)

App Idea: ${idea}
Tech Stack: ${JSON.stringify(techStack)}
UI Design Notes: ${uiDesign.substring(0, 500)}

Generated Code:
${contextSnippet}

IMPORTANT: Return ONLY the complete HTML document. No markdown, no explanation. Start with <!DOCTYPE html>`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!response.ok) throw new Error('API error');
    const data = await response.json();
    const raw = data.content?.map((c: any) => c.text || '').join('') || '';
    // Strip any accidental markdown fences
    const clean = raw.replace(/^```html?\n?/i, '').replace(/```$/, '').trim();
    if (clean.startsWith('<!DOCTYPE') || clean.startsWith('<html')) return clean;
    throw new Error('Invalid HTML response');
  } catch {
    // Graceful fallback — rich static preview
    return buildFallbackPreview(files, idea, techStack, uiDesign);
  }
}

// ─── Rich fallback preview (no API call needed) ───────────────────────────────

function buildFallbackPreview(
  files: { path: string; content: string }[],
  idea: string,
  techStack: any,
  uiDesign: string,
): string {
  // Parse color palette from uiDesign if available
  const colorMatch = uiDesign.match(/primary[:\s]+([#\w]+)/i);
  const primaryColor = colorMatch?.[1] || '#6366f1';

  // Parse pages from uiDesign
  const pageMatches = [...uiDesign.matchAll(/`\/([^`\s]+)`|route[:\s]+\/([^\s\n]+)/gi)];
  const pages = pageMatches
    .map(m => '/' + (m[1] || m[2]))
    .filter((p, i, a) => a.indexOf(p) === i)
    .slice(0, 6);

  const navPages = pages.length > 0 ? pages : ['/', '/dashboard', '/about'];

  // Count file types
  const fileTypes = files.reduce((acc, f) => {
    const ext = f.path.split('.').pop() || 'other';
    acc[ext] = (acc[ext] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalKb = Math.round(files.reduce((a, f) => a + f.content.length, 0) / 1024);
  const appName = idea.split(' ').slice(0, 4).join(' ');

  const icons: Record<string, string> = {
    ts: '🔷', tsx: '⚛️', js: '🟡', jsx: '⚛️', json: '📦',
    css: '🎨', py: '🐍', go: '🐹', rb: '💎', vue: '💚',
    md: '📝', yml: '⚙️', yaml: '⚙️', sh: '💻', sql: '🗃️',
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${appName} — Preview</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{--primary:${primaryColor};--bg:#0f0f17;--card:#1a1a2e;--border:#2a2a40;--text:#e2e2f0;--muted:#888}
body{font-family:'Segoe UI',system-ui,sans-serif;background:var(--bg);color:var(--text);display:flex;flex-direction:column;min-height:100vh}
/* Nav */
nav{background:#111120;border-bottom:1px solid var(--border);padding:0 24px;display:flex;align-items:center;height:56px;gap:24px;position:sticky;top:0;z-index:100}
.logo{font-weight:700;font-size:18px;color:var(--primary);display:flex;align-items:center;gap:8px}
.logo-icon{width:32px;height:32px;background:var(--primary);border-radius:8px;display:flex;align-items:center;justify-content:center;color:#000;font-size:16px}
.nav-links{display:flex;gap:4px;flex:1}
.nav-link{padding:6px 14px;border-radius:8px;font-size:13px;cursor:pointer;transition:all .15s;color:var(--muted);border:1px solid transparent}
.nav-link:hover{color:var(--text);background:rgba(255,255,255,.05)}
.nav-link.active{color:var(--primary);background:rgba(99,102,241,.12);border-color:rgba(99,102,241,.25)}
.nav-actions{display:flex;gap:8px;margin-left:auto}
.btn{padding:7px 16px;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;transition:all .15s;border:none}
.btn-primary{background:var(--primary);color:#fff}
.btn-primary:hover{opacity:.9;transform:translateY(-1px)}
.btn-outline{background:transparent;color:var(--muted);border:1px solid var(--border)}
.btn-outline:hover{color:var(--text);border-color:rgba(255,255,255,.3)}
/* Pages */
.page{display:none;flex:1;flex-direction:column}
.page.active{display:flex}
/* Hero */
.hero{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:64px 24px;text-align:center;background:radial-gradient(ellipse at top,rgba(99,102,241,.08) 0%,transparent 70%)}
.hero h1{font-size:clamp(28px,5vw,52px);font-weight:800;line-height:1.15;margin-bottom:16px}
.hero h1 span{color:var(--primary)}
.hero p{font-size:17px;color:var(--muted);max-width:520px;line-height:1.7;margin-bottom:32px}
.hero-actions{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
.hero-badge{display:inline-flex;align-items:center;gap:6px;background:rgba(99,102,241,.1);border:1px solid rgba(99,102,241,.25);color:var(--primary);padding:5px 14px;border-radius:20px;font-size:12px;font-weight:500;margin-bottom:24px}
/* Stats */
.stats-row{display:flex;gap:16px;justify-content:center;flex-wrap:wrap;padding:0 24px 48px}
.stat-card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:20px 28px;text-align:center;min-width:130px}
.stat-n{font-size:28px;font-weight:800;color:var(--primary)}
.stat-l{font-size:11px;color:var(--muted);margin-top:4px;text-transform:uppercase;letter-spacing:.06em}
/* Dashboard */
.dashboard-layout{display:flex;flex:1;gap:0}
.sidebar{width:220px;border-right:1px solid var(--border);padding:16px 12px;background:#0d0d1a;flex-shrink:0}
.sidebar-item{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;font-size:13px;cursor:pointer;transition:all .15s;color:var(--muted);margin-bottom:2px}
.sidebar-item:hover{background:rgba(255,255,255,.05);color:var(--text)}
.sidebar-item.active{background:rgba(99,102,241,.12);color:var(--primary)}
.sidebar-icon{font-size:16px;width:20px;text-align:center}
.main-content{flex:1;padding:24px;overflow-y:auto}
.page-title{font-size:22px;font-weight:700;margin-bottom:20px}
.card-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px;margin-bottom:24px}
.card{background:var(--card);border:1px solid var(--border);border-radius:12px;padding:18px}
.card-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.card-icon{font-size:22px}
.card-value{font-size:24px;font-weight:700;color:var(--primary)}
.card-label{font-size:11px;color:var(--muted);margin-top:3px}
.card-trend{font-size:11px;color:#4ade80}
/* Table */
.table-card{background:var(--card);border:1px solid var(--border);border-radius:12px;overflow:hidden}
.table-header{padding:14px 18px;border-bottom:1px solid var(--border);font-weight:600;font-size:14px;display:flex;align-items:center;justify-content:space-between}
table{width:100%;border-collapse:collapse}
th{padding:10px 16px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);border-bottom:1px solid var(--border)}
td{padding:12px 16px;font-size:13px;border-bottom:1px solid rgba(255,255,255,.04)}
tr:last-child td{border-bottom:none}
tr:hover td{background:rgba(255,255,255,.02)}
.badge{display:inline-flex;align-items:center;padding:2px 8px;border-radius:6px;font-size:11px;font-weight:500}
.badge-green{background:#4ade8015;color:#4ade80}
.badge-yellow{background:#facc1515;color:#facc15}
.badge-red{background:#f8717115;color:#f87171}
/* Files page */
.files-grid{display:grid;gap:8px}
.file-row{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:12px 16px;display:flex;align-items:center;gap:12px;transition:border-color .2s}
.file-row:hover{border-color:rgba(99,102,241,.4)}
.file-icon{font-size:18px;width:32px;text-align:center}
.file-path{flex:1;font-size:12px;font-family:monospace;color:#ccc}
.file-size{font-size:11px;color:var(--muted)}
/* Features */
.features-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;padding:0 24px 48px}
.feature{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:22px}
.feature-icon{font-size:28px;margin-bottom:12px}
.feature h3{font-weight:600;margin-bottom:8px}
.feature p{font-size:13px;color:var(--muted);line-height:1.6}
/* Preview banner */
.preview-banner{background:rgba(99,102,241,.08);border-bottom:1px solid rgba(99,102,241,.2);padding:8px 24px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px;color:rgba(99,102,241,.9)}
.pulse-dot{width:6px;height:6px;background:var(--primary);border-radius:50%;animation:pulse 2s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
/* Form */
.form-section{max-width:480px;margin:0 auto;padding:32px 24px}
.form-group{margin-bottom:18px}
label{display:block;font-size:13px;font-weight:500;margin-bottom:6px;color:var(--muted)}
input,textarea,select{width:100%;background:#0d0d1a;border:1px solid var(--border);border-radius:8px;padding:10px 14px;font-size:14px;color:var(--text);outline:none;transition:border-color .15s;font-family:inherit}
input:focus,textarea:focus,select:focus{border-color:var(--primary)}
textarea{min-height:100px;resize:vertical}
footer{border-top:1px solid var(--border);padding:16px 24px;text-align:center;font-size:12px;color:var(--muted)}
</style>
</head>
<body>

<div class="preview-banner">
  <div class="pulse-dot"></div>
  AI-generated preview • Interactive demo of <strong style="color:var(--primary);margin:0 4px">${appName}</strong>
</div>

<nav>
  <div class="logo">
    <div class="logo-icon">⚡</div>
    ${appName}
  </div>
  <div class="nav-links">
    ${navPages.slice(0, 5).map((p, i) => {
      const label = p === '/' ? 'Home' : p.replace(/\//g, '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      return `<div class="nav-link${i === 0 ? ' active' : ''}" onclick="showPage('${p}')">${label}</div>`;
    }).join('')}
  </div>
  <div class="nav-actions">
    <button class="btn btn-outline" onclick="showPage('/login')">Sign In</button>
    <button class="btn btn-primary" onclick="showPage('/dashboard')">Dashboard</button>
  </div>
</nav>

<!-- HOME PAGE -->
<div class="page active" id="page-home">
  <div class="hero">
    <div class="hero-badge">✨ AI-Powered Application</div>
    <h1>Welcome to <span>${appName}</span></h1>
    <p>${idea}</p>
    <div class="hero-actions">
      <button class="btn btn-primary" style="padding:12px 28px;font-size:15px" onclick="showPage('/dashboard')">Get Started →</button>
      <button class="btn btn-outline" style="padding:12px 28px;font-size:15px" onclick="showPage('/features')">Learn More</button>
    </div>
  </div>
  <div class="stats-row">
    <div class="stat-card"><div class="stat-n">${files.length}</div><div class="stat-l">Files Generated</div></div>
    <div class="stat-card"><div class="stat-n">${totalKb}KB</div><div class="stat-l">Total Code</div></div>
    <div class="stat-card"><div class="stat-n">${Object.keys(fileTypes).length}</div><div class="stat-l">File Types</div></div>
    <div class="stat-card"><div class="stat-n">100%</div><div class="stat-l">AI Generated</div></div>
  </div>
  <div class="features-grid">
    ${['🚀 Fast & Scalable', '🔒 Secure by Default', '🎨 Beautiful UI', '📊 Analytics Ready', '🔌 API First', '🌍 Production Ready'].map(f => {
      const [icon, ...rest] = f.split(' ');
      return `<div class="feature"><div class="feature-icon">${icon}</div><h3>${rest.join(' ')}</h3><p>Built with best practices and modern architecture patterns for your ${appName} application.</p></div>`;
    }).join('')}
  </div>
</div>

<!-- DASHBOARD PAGE -->
<div class="page" id="page-dashboard" style="flex-direction:row">
  <div class="sidebar">
    <div style="font-size:10px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);padding:0 12px 10px">Navigation</div>
    ${['📊 Overview','📈 Analytics','👥 Users','📦 Projects','⚙️ Settings','🔔 Notifications'].map((item, i) =>
      `<div class="sidebar-item${i===0?' active':''}" onclick="this.parentElement.querySelectorAll('.sidebar-item').forEach(e=>e.classList.remove('active'));this.classList.add('active')">\
      <span class="sidebar-icon">${item.split(' ')[0]}</span>${item.split(' ').slice(1).join(' ')}</div>`
    ).join('')}
  </div>
  <div class="main-content">
    <div class="page-title">Dashboard Overview</div>
    <div class="card-grid">
      ${[['📈','2,847','Total Users','+12.5%'],['💰','$48,291','Revenue','+8.3%'],['📦','384','Projects','+24'],['✅','98.9%','Uptime','Stable']].map(([icon,val,label,trend]) =>
        `<div class="card"><div class="card-header"><span class="card-icon">${icon}</span><span class="card-trend">${trend}</span></div><div class="card-value">${val}</div><div class="card-label">${label}</div></div>`
      ).join('')}
    </div>
    <div class="table-card">
      <div class="table-header">
        Recent Activity
        <button class="btn btn-outline" style="font-size:12px;padding:5px 12px">View All</button>
      </div>
      <table>
        <tr><th>User</th><th>Action</th><th>Date</th><th>Status</th></tr>
        ${[['Alice Chen','Created project','2 min ago','Active'],['Bob Kumar','Updated settings','1h ago','Active'],['Carol Wu','Deployed app','3h ago','Deployed'],['David Lee','New signup','5h ago','Pending'],['Eva Park','API integration','1d ago','Active']].map(([u,a,d,s]) =>
          `<tr><td>${u}</td><td>${a}</td><td style="color:var(--muted)">${d}</td><td><span class="badge ${s==='Active'?'badge-green':s==='Deployed'?'badge-green':'badge-yellow'}">${s}</span></td></tr>`
        ).join('')}
      </table>
    </div>
  </div>
</div>

<!-- FILES PAGE -->
<div class="page" id="page-files">
  <div style="padding:24px">
    <div class="page-title">Generated Files (${files.length})</div>
    <div class="files-grid">
      ${files.slice(0, 30).map(f => {
        const ext = f.path.split('.').pop() || '';
        const size = (f.content.length / 1024).toFixed(1);
        return `<div class="file-row"><span class="file-icon">${icons[ext]||'📄'}</span><span class="file-path">${f.path}</span><span class="badge" style="background:rgba(255,255,255,.06);color:var(--muted)">.${ext}</span><span class="file-size">${size}KB</span></div>`;
      }).join('')}
      ${files.length > 30 ? `<div style="text-align:center;padding:12px;color:var(--muted);font-size:13px">... and ${files.length-30} more files</div>` : ''}
    </div>
  </div>
</div>

<!-- LOGIN PAGE -->
<div class="page" id="page-login">
  <div class="form-section">
    <div style="text-align:center;margin-bottom:32px">
      <h2 style="font-size:24px;font-weight:700;margin-bottom:8px">Sign In</h2>
      <p style="color:var(--muted);font-size:14px">Welcome back to ${appName}</p>
    </div>
    <div class="form-group"><label>Email Address</label><input type="email" placeholder="you@example.com"></div>
    <div class="form-group"><label>Password</label><input type="password" placeholder="••••••••"></div>
    <button class="btn btn-primary" style="width:100%;padding:12px;font-size:15px;margin-top:8px" onclick="showPage('/dashboard')">Sign In →</button>
    <div style="text-align:center;margin-top:16px;font-size:13px;color:var(--muted)">Don't have an account? <span style="color:var(--primary);cursor:pointer" onclick="showPage('/register')">Sign up</span></div>
  </div>
</div>

<!-- FEATURES PAGE -->
<div class="page" id="page-features">
  <div class="hero" style="padding:40px 24px 24px">
    <div class="hero-badge">🎯 Everything you need</div>
    <h1>Powerful <span>Features</span></h1>
    <p>Built with the latest technologies for ${appName}</p>
  </div>
  <div class="features-grid">
    ${techStack?.frontend ? `<div class="feature"><div class="feature-icon">🖥️</div><h3>Frontend: ${techStack.frontend}</h3><p>Modern UI framework for building fast, responsive interfaces with great developer experience.</p></div>` : ''}
    ${techStack?.backend ? `<div class="feature"><div class="feature-icon">⚙️</div><h3>Backend: ${techStack.backend}</h3><p>Robust server-side framework with excellent performance and scalability characteristics.</p></div>` : ''}
    ${techStack?.database ? `<div class="feature"><div class="feature-icon">🗄️</div><h3>Database: ${techStack.database}</h3><p>Reliable data storage with ACID compliance and high-performance queries.</p></div>` : ''}
    <div class="feature"><div class="feature-icon">🔒</div><h3>Authentication</h3><p>Secure user authentication and authorization with JWT tokens and session management.</p></div>
    <div class="feature"><div class="feature-icon">🌐</div><h3>REST API</h3><p>Well-documented RESTful API with versioning, rate limiting, and comprehensive error handling.</p></div>
    <div class="feature"><div class="feature-icon">🐳</div><h3>Docker Ready</h3><p>Containerized deployment with docker-compose for consistent environments across platforms.</p></div>
  </div>
</div>

<!-- Default fallback pages -->
<div class="page" id="page-default">
  <div class="hero">
    <h1>Coming <span>Soon</span></h1>
    <p>This section is part of the generated ${appName} application.</p>
    <button class="btn btn-primary" onclick="showPage('/')">← Back to Home</button>
  </div>
</div>

<footer>
  ${appName} • Generated by AI App Builder • ${files.length} files • ${totalKb}KB
  <span style="margin-left:12px;color:var(--primary)">Stack: ${[techStack?.frontend, techStack?.backend, techStack?.database].filter(Boolean).join(' + ') || 'AI Generated'}</span>
</footer>

<script>
const pageMap = {
  '/': 'page-home',
  '/dashboard': 'page-dashboard',
  '/files': 'page-files',
  '/login': 'page-login',
  '/signin': 'page-login',
  '/features': 'page-features',
};

function showPage(route) {
  // Update nav
  document.querySelectorAll('.nav-link').forEach(el => {
    el.classList.toggle('active', el.textContent.trim().toLowerCase() === (route === '/' ? 'home' : route.replace(/\\//g,'').replace(/-/g,' ')));
  });

  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Show target page
  const targetId = pageMap[route] || 'page-default';
  const target = document.getElementById(targetId);
  if (target) target.classList.add('active');
}

// Make nav links work
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    const text = link.textContent.trim().toLowerCase();
    const route = text === 'home' ? '/' : '/' + text.replace(/\\s+/g, '-');
    showPage(route);
  });
});
</script>
</body>
</html>`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function PreviewTab() {
  const {
    generatedFiles, idea, uiDesign, techStack,
    setActiveTab, setPreviewVisited,
  } = useProjectStore();

  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewHtml, setPreviewHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [useAI, setUseAI] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Mark preview as visited when component mounts
  useEffect(() => {
    setPreviewVisited(true);
  }, [setPreviewVisited]);

  // Generate preview when files are available
  useEffect(() => {
    if (generatedFiles.length > 0 && !previewHtml) {
      generatePreview(false);
    }
  }, [generatedFiles]);

  async function generatePreview(withAI: boolean) {
    setLoading(true);
    setUseAI(withAI);
    try {
      let html: string;
      if (withAI) {
        html = await generateAIPreview(generatedFiles, idea, uiDesign, techStack);
      } else {
        html = buildFallbackPreview(generatedFiles, idea, techStack, uiDesign);
      }
      setPreviewHtml(html);
    } finally {
      setLoading(false);
    }
  }

  const widths: Record<string, string> = {
    desktop: '100%',
    tablet: '768px',
    mobile: '375px',
  };

  async function handleDownload() {
    setDownloading(true);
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
      const blob = new Blob([JSON.stringify({ files: generatedFiles }, null, 2)]);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'project.json'; a.click();
    } finally { setDownloading(false); }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <span className="text-white font-medium text-sm">Live Preview</span>
          {previewHtml && (
            <span className="text-[10px] bg-[rgba(0,255,136,0.1)] text-[var(--accent-green)] border border-[rgba(0,255,136,0.2)] px-2 py-0.5 rounded-full">
              {useAI ? 'AI Rendered' : 'Interactive Demo'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Viewport toggle */}
          <div className="flex bg-[var(--bg-card)] border border-[var(--border)] rounded-lg p-0.5">
            {([
              { key: 'desktop', Icon: Monitor },
              { key: 'tablet',  Icon: Tablet },
              { key: 'mobile',  Icon: Smartphone },
            ] as const).map(({ key, Icon }) => (
              <button
                key={key}
                onClick={() => setViewport(key)}
                className={`p-1.5 rounded-md transition-all ${
                  viewport === key
                    ? 'bg-[var(--accent-green)] text-black'
                    : 'text-[var(--text-muted)] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>

          {/* AI re-render */}
          <button
            onClick={() => generatePreview(true)}
            disabled={loading || generatedFiles.length === 0}
            className="flex items-center gap-1.5 text-xs text-[var(--accent-green)] border border-[rgba(0,255,136,0.3)] rounded-lg px-3 py-1.5 hover:bg-[rgba(0,255,136,0.08)] transition-all disabled:opacity-40"
          >
            <Wand2 className="w-3.5 h-3.5" />
            {loading && useAI ? 'Rendering...' : 'AI Render'}
          </button>

          {/* Refresh */}
          <button
            onClick={() => generatePreview(false)}
            disabled={loading || generatedFiles.length === 0}
            className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:text-white transition-all disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading && !useAI ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          {/* Download */}
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] border border-[var(--border)] rounded-lg px-3 py-1.5 hover:border-[var(--accent-green)] hover:text-[var(--accent-green)] transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? 'Zipping...' : 'Download ZIP'}
          </button>

          {/* Go to Deploy */}
          <button
            onClick={() => setActiveTab('deploy')}
            className="flex items-center gap-1.5 text-xs bg-[var(--accent-green)] text-black font-semibold rounded-lg px-4 py-1.5 hover:brightness-110 transition-all"
          >
            <Rocket className="w-3.5 h-3.5" />
            Deploy →
          </button>
        </div>
      </div>

      {/* Preview frame */}
      <div className="flex-1 bg-[#050508] flex items-start justify-center overflow-auto p-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-[var(--text-muted)]">
            <div className="w-10 h-10 border-2 border-[rgba(0,255,136,0.2)] border-t-[var(--accent-green)] rounded-full animate-spin" />
            <p className="text-sm">{useAI ? 'AI is rendering your app…' : 'Building preview…'}</p>
          </div>
        ) : previewHtml ? (
          <div
            className="transition-all duration-300 h-full"
            style={{ width: widths[viewport] }}
          >
            <iframe
              ref={iframeRef}
              srcDoc={previewHtml}
              title="App Preview"
              sandbox="allow-scripts"
              className="w-full rounded-xl border border-[var(--border)] shadow-2xl"
              style={{ height: 'calc(100vh - 148px)', minHeight: '500px' }}
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-[var(--text-muted)]">
            <span className="text-4xl">👁️</span>
            <p className="text-sm">Generate code first to see the preview</p>
          </div>
        )}
      </div>
    </div>
  );
}
