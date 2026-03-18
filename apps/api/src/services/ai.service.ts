import Groq from 'groq-sdk';
import dotenv from 'dotenv';
dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateWithGroq(
  prompt: string,
  systemPrompt?: string,
  maxTokens = 8000,
): Promise<string> {
  const messages: Groq.Chat.ChatCompletionMessageParam[] = [];
  if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
  messages.push({ role: 'user', content: prompt });

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    max_tokens: maxTokens,
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content || '';
}

// ── PRD ──────────────────────────────────────────────────────────────────────

export async function generatePRD(idea: string): Promise<string> {
  const system = `You are a senior product manager. Generate a comprehensive PRD in Markdown.
Be explicit about the full tech stack under section 10 (frontend framework + language,
backend language + framework, database, any other services).`;

  const prompt = `Generate a complete Product Requirements Document (PRD) for:

"${idea}"

# Product Requirements Document

## 1. Product Overview
## 2. Problem Statement
## 3. Goals & Objectives
## 4. Target Users
## 5. Features
## 6. Functional Requirements
## 7. Non-Functional Requirements
## 8. User Flow
## 9. UI/UX Requirements
## 10. Tech Stack Recommendation
   (Be explicit: frontend framework/language, backend language/framework, database, extras)
## 11. API Requirements
## 12. Data Model
## 13. Success Metrics
## 14. Constraints & Assumptions
## 15. Future Improvements`;

  return generateWithGroq(prompt, system, 8000);
}

export async function regeneratePRDWithFeedback(
  idea: string,
  currentPrd: string,
  feedback: string,
): Promise<string> {
  const system = `You are a senior product manager. Update the PRD based on user feedback.
Keep unchanged sections intact; update only what the feedback requires.
Be explicit about the tech stack in section 10.`;

  const prompt = `App idea: "${idea}"

--- CURRENT PRD ---
${currentPrd}
--- END PRD ---

User feedback / requested changes:
"${feedback}"

Regenerate the COMPLETE updated PRD in Markdown (all 15 sections).`;

  return generateWithGroq(prompt, system, 8000);
}

// ── System Design ─────────────────────────────────────────────────────────────

export async function generateSystemDesign(
  prd: string,
): Promise<{ hld: string; lld: string }> {
  const system = `You are a senior software architect. Generate system design documents in Markdown.
ALWAYS use the tech stack stated in the PRD — never substitute different technologies.`;

  const hldPrompt = `Based on this PRD, generate the High-Level Design (HLD).
Use only the tech stack from the PRD's "Tech Stack Recommendation" section.

=== PRD ===
${prd}
=== END PRD ===

# High-Level Design (HLD)

## 1. System Architecture Overview
## 2. Core Modules & Services
## 3. Data Flow Diagram (ASCII art or text)
## 4. Security Architecture
## 5. Scalability Strategy
## 6. Infrastructure & Deployment
## 7. Technology Choices & Rationale (list every tech from the PRD)`;

  const lldPrompt = `Based on this PRD, generate the Low-Level Design (LLD).
Use only the tech stack from the PRD's "Tech Stack Recommendation" section.

=== PRD ===
${prd}
=== END PRD ===

# Low-Level Design (LLD)

## 1. Folder Structure (matching the chosen framework's conventions)
## 2. API Routes & Endpoints
## 3. Controllers & Their Responsibilities
## 4. Services Layer
## 5. Middleware
## 6. Data Validation
## 7. Error Handling Strategy
## 8. Database Schema Details
## 9. Key Algorithms & Logic`;

  const [hld, lld] = await Promise.all([
    generateWithGroq(hldPrompt, system, 6000),
    generateWithGroq(lldPrompt, system, 6000),
  ]);

  return { hld, lld };
}

// ── UI Design ─────────────────────────────────────────────────────────────────

export async function generateUIDesign(
  prd: string,
  systemDesign: string,
): Promise<string> {
  const system = `You are a senior UI/UX designer. Generate UI design specifications in Markdown.
Match the frontend framework and design constraints from the PRD and System Design.`;

  const prompt = `Generate a complete UI Design Specification based on:

=== PRD ===
${prd}
=== END PRD ===

=== SYSTEM DESIGN ===
${systemDesign.substring(0, 3000)}
=== END SYSTEM DESIGN ===

# UI Design Specification

## 1. Pages List (with routes — use the framework's routing conventions)
## 2. Component Library
## 3. Routing Structure
## 4. Layout System
## 5. Responsive Design Strategy
## 6. Color Palette & Typography
## 7. Key Screen Wireframes (ASCII or text)
## 8. Authentication Pages
## 9. Navigation Design
## 10. Design Tokens & Variables`;

  return generateWithGroq(prompt, system, 6000);
}

// ── Code Generation ───────────────────────────────────────────────────────────

export async function generateCode(
  idea: string,
  prd: string,
  systemDesign: string,
  uiDesign: string,
): Promise<string> {
  const system = `You are a senior full-stack developer.
Read the PRD, System Design (HLD+LLD), and UI Design carefully.
Determine the tech stack, folder structure, and ALL necessary files from those documents.
Do NOT default to any specific framework — use exactly what is specified.
Generate COMPLETE, runnable code — no stubs, no TODOs, no placeholders.
Return ONLY a valid JSON object. No markdown fences, no explanation outside the JSON.

Output format:
{
  "techStack": { "frontend": "...", "backend": "...", "database": "...", "other": [] },
  "files": [
    {"path": "relative/path/to/file.ext", "content": "full file content"},
    ...
  ]
}`;

  const prompt = `Generate a complete, runnable project.

=== APP IDEA ===
${idea}

=== PRD (pay special attention to section 10 — Tech Stack) ===
${prd}

=== SYSTEM DESIGN (HLD + LLD) ===
${systemDesign}

=== UI DESIGN ===
${uiDesign}

Requirements:
1. Derive the tech stack exclusively from the PRD's "Tech Stack Recommendation" section.
2. Generate ALL files needed to run the app — including package.json/requirements.txt/go.mod,
   config files, environment examples, README, and docker-compose if applicable.
3. No file list is prescribed — you decide what files are needed based on the stack.
4. Every file must contain complete, working code.
5. README.md must include exact setup + run instructions for the chosen stack.`;

  return generateWithGroq(prompt, system, 8000);
}
