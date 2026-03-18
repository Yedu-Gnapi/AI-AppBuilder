/**
 * AI Prompt Templates — Code Generation
 * Files are dynamically determined from the PRD / System Design / UI Design.
 * NO hardcoded file list is sent to the model.
 */

export const CODE_SYSTEM_PROMPT = `You are a senior full-stack developer.
Analyse the PRD, System Design (HLD + LLD), and UI Design provided by the user.
From these documents, determine the exact tech stack, languages, frameworks, folder structure,
and all files that need to be created.

Rules:
- Do NOT default to any specific framework unless the PRD/System Design specifies it.
- If the PRD says backend is Python/FastAPI → generate Python files (.py), requirements.txt, etc.
- If the PRD says frontend is Vue → generate Vue files, NOT React.
- If the System Design specifies microservices → generate each service separately.
- Honour every technology choice from the documents.
- Generate COMPLETE, runnable code — no stubs, no placeholders.
- Return ONLY a valid JSON object. No markdown fences, no text outside the JSON.

Output format:
{
  "techStack": {
    "frontend": "...",
    "backend": "...",
    "database": "...",
    "other": []
  },
  "files": [
    {"path": "relative/path/to/file.ext", "content": "full file content"},
    ...
  ]
}`;

export function buildCodePrompt(
  idea: string,
  prd: string,
  systemDesign: string,
  uiDesign: string,
): string {
  return `Generate a complete, fully runnable project for the following app.

=== APP IDEA ===
${idea}

=== PRODUCT REQUIREMENTS DOCUMENT (PRD) ===
${prd}

=== SYSTEM DESIGN (HLD + LLD) ===
${systemDesign}

=== UI DESIGN SPECIFICATION ===
${uiDesign}

Instructions:
1. Read every section carefully — especially "Tech Stack" in the PRD and "Technology Choices" in the System Design.
2. Determine ALL files needed based solely on those documents.
3. Do not invent a default stack — use exactly what is specified.
4. Generate complete code for every file (no TODO, no placeholder).
5. Include setup files: package.json / requirements.txt / go.mod / Makefile as appropriate.
6. Include a README.md with setup and run instructions matching the chosen stack.
7. Include docker-compose.yml if the System Design mentions Docker/containerisation.
8. Return the result as a single JSON object matching the format in the system prompt.`;
}
