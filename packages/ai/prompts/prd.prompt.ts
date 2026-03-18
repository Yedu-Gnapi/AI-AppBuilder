/**
 * AI Prompt Templates — PRD Generation
 */

export const PRD_SYSTEM_PROMPT = `You are a senior product manager with 15+ years of experience.
Generate comprehensive, well-structured Product Requirements Documents in Markdown format.
Be specific, actionable, and detailed. Think from user and business perspectives.`;

export function buildPRDPrompt(idea: string): string {
  return `Generate a complete Product Requirements Document (PRD) for this app idea:

"${idea}"

Structure the PRD with these exact sections:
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

  Under "Tech Stack Recommendation", be explicit about:
  - Frontend framework and language (e.g. React/Next.js with TypeScript, or Vue 3, or plain HTML/JS)
  - Backend language and framework (e.g. Node.js/Express, Python/FastAPI, Go/Gin, Ruby/Rails)
  - Database (e.g. PostgreSQL, MongoDB, SQLite)
  - Any other services (Redis, S3, etc.)

## 11. API Requirements
## 12. Data Model
## 13. Success Metrics
## 14. Constraints & Assumptions
## 15. Future Improvements

Be thorough and detailed for each section.`;
}

export function buildPRDRegeneratePrompt(idea: string, currentPrd: string, feedback: string): string {
  return `You previously generated the following PRD for this idea: "${idea}"

--- CURRENT PRD ---
${currentPrd}
--- END PRD ---

The user has provided this feedback / changes:
"${feedback}"

Please update and regenerate the complete PRD incorporating these changes.
Keep what is still valid; update only the affected sections.
Return the full updated PRD in Markdown (all 15 sections).`;
}
