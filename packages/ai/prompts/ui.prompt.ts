/**
 * AI Prompt Templates — UI Design Generation
 * Uses the full PRD + full System Design to stay consistent.
 */

export const UI_SYSTEM_PROMPT = `You are a senior UI/UX designer and frontend architect.
Generate detailed, practical UI design specifications in Markdown format.
Always match the frontend framework and design constraints from the PRD and System Design.`;

export function buildUIDesignPrompt(prd: string, systemDesign: string): string {
  return `Based on the PRD and System Design below, generate a complete UI Design specification.
IMPORTANT: The pages, components, and routing must use the frontend framework specified in the PRD.

=== PRD ===
${prd}
=== END PRD ===

=== SYSTEM DESIGN ===
${systemDesign}
=== END SYSTEM DESIGN ===

# UI Design Specification

## 1. Pages List (with routes — use routing conventions of the specified framework)
## 2. Component Library
## 3. Routing Structure
## 4. Layout System
## 5. Responsive Design Strategy
## 6. Color Palette & Typography
## 7. Key Screen Wireframes (ASCII or text description)
## 8. Authentication Pages
## 9. Navigation Design
## 10. Design Tokens & Variables`;
}

export function buildUIRegeneratePrompt(
  prd: string,
  systemDesign: string,
  currentUiDesign: string,
): string {
  return `The PRD or System Design has been updated. Regenerate the UI Design to match.

=== UPDATED PRD ===
${prd}
=== END PRD ===

=== UPDATED SYSTEM DESIGN ===
${systemDesign}
=== END SYSTEM DESIGN ===

Previous UI Design for reference:
${currentUiDesign.substring(0, 1000)}

Generate the new complete UI Design Specification in Markdown.
Ensure pages and components align with the updated tech stack and requirements.`;
}
