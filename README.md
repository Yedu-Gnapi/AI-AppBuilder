# AI App Builder v3 — Fixed & Enhanced

Turn any idea into a full-stack app: **Idea → PRD → System Design → UI Design → Code → Preview → Deploy**

## What's New (Fixed)

| Fix | Details |
|-----|---------|
| ✅ **Dynamic code generation** | No hardcoded file list. AI reads your PRD's "Tech Stack" section and generates the exact files needed (Python, Go, Ruby, etc.) |
| ✅ **Cascade propagation** | Editing PRD can auto-update System Design + UI Design. Editing System Design can auto-update UI Design |
| ✅ **Feedback-driven PRD regen** | Enter specific change notes (e.g. "switch backend to FastAPI") and regenerate |
| ✅ **Stale code clearing** | Any upstream change invalidates generated code so you never see outdated output |
| ✅ **Tech Stack badge** | Code tab shows detected stack (frontend / backend / database) from AI output |
| ✅ **Better JSON parsing** | Strips markdown fences; falls back gracefully with a README placeholder |

## Quick Start

### Prerequisites
- Node.js 18+
- A free [Groq API key](https://console.groq.com)

### 1. Install dependencies

```bash
# Root
npm install

# API
cd apps/api && npm install

# Web
cd apps/web && npm install
```

### 2. Configure environment

```bash
# API
cp apps/api/.env.example apps/api/.env
# Edit apps/api/.env → set GROQ_API_KEY=your_key_here

# Web
cp apps/web/.env.example apps/web/.env
# NEXT_PUBLIC_API_URL defaults to http://localhost:4000/api
```

### 3. Run

**Terminal 1 — API:**
```bash
cd apps/api && npm run dev
```

**Terminal 2 — Web:**
```bash
cd apps/web && npm run dev
```

Open **http://localhost:3000**

---

## How the Cascade Works

```
[Idea] 
   ↓ Generate
[PRD] ── edit/feedback ──→ Regenerate with cascade checkbox
   ↓ Approve                      ↓ auto-updates
[System Design] ── edit ──→ Regenerate with cascade checkbox
   ↓ Approve                      ↓ auto-updates
[UI Design] ── edit ──→ Regenerate
   ↓ Approve                      ↓ clears stale code
[Code] ← reads all upstream inputs dynamically
```

Whenever you change something upstream, the downstream tabs are cleared or auto-regenerated (depending on your cascade toggle), ensuring everything stays consistent.

## Tech Stack

- **Frontend**: Next.js 14, Tailwind CSS, Zustand, Monaco Editor
- **Backend**: Express.js, TypeScript
- **AI**: Groq API (LLaMA 3.3-70b)
- **Generated apps**: Any stack the AI decides from the PRD
