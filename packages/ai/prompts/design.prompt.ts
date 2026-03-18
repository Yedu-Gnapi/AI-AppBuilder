/**
 * AI Prompt Templates — System Design Generation
 * The PRD is passed in full so every tech-stack change is reflected.
 */

export const DESIGN_SYSTEM_PROMPT = `You are a senior software architect with expertise in
distributed systems, microservices, and full-stack development.
Generate detailed, practical system design documents in Markdown format.
Always respect the tech stack and constraints specified in the PRD.`;

export function buildHLDPrompt(prd: string): string {
  return `Based on this PRD, generate a High-Level Design (HLD) document.
IMPORTANT: Use the tech stack specified in the PRD — do not substitute different technologies.

=== PRD ===
${prd}
=== END PRD ===

# High-Level Design (HLD)

## 1. System Architecture Overview
## 2. Core Modules & Services
## 3. Data Flow Diagram (describe with ASCII art or text)
## 4. Security Architecture
## 5. Scalability Strategy
## 6. Infrastructure & Deployment
## 7. Technology Choices & Rationale

Under section 7, explicitly list every technology from the PRD's Tech Stack Recommendation
and explain why it fits. Do not add or swap technologies.`;
}

export function buildLLDPrompt(prd: string, hld: string): string {
  return `Based on the PRD and HLD below, generate a Low-Level Design (LLD) document.
IMPORTANT: Use the tech stack from the PRD — do not introduce different languages or frameworks.

=== PRD ===
${prd}
=== END PRD ===

=== HLD (for context) ===
${hld.substring(0, 2000)}
=== END HLD ===

# Low-Level Design (LLD)

## 1. Folder Structure (matching the chosen framework conventions)
## 2. API Routes & Endpoints
## 3. Controllers & Their Responsibilities
## 4. Services Layer
## 5. Middleware
## 6. Data Validation
## 7. Error Handling Strategy
## 8. Database Schema Details
## 9. Key Algorithms & Logic`;
}

export function buildDesignRegeneratePrompt(prd: string, currentHld: string, currentLld: string): string {
  return `The PRD has been updated. Regenerate the System Design to match the new PRD exactly.

=== UPDATED PRD ===
${prd}
=== END PRD ===

Previous HLD for reference (may need significant changes):
${currentHld.substring(0, 1000)}

Generate the new complete HLD and LLD as separate Markdown documents.
Respect the tech stack in the updated PRD above.`;
}
