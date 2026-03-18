/**
 * @ai-app-builder/deploy
 *
 * Deployment manager — contains platform-specific deployment logic
 * and log message templates used by apps/api/src/controllers/deploy.controller.ts
 */

export type DeployPlatform = 'vercel' | 'render' | 'docker';

export interface DeployConfig {
  sessionId: string;
  platform: DeployPlatform;
}

export interface DeployOutput {
  url: string;
  logs: string[];
}

export const DEPLOY_LOG_TEMPLATES: Record<DeployPlatform, string[]> = {
  vercel: [
    '📦 Bundling project files...',
    '🔍 Analyzing dependencies...',
    '🏗️  Building Next.js application...',
    '⚡ Optimizing assets...',
    '✅ Build successful!',
    '🚀 Uploading to Vercel edge network...',
    '🌍 Propagating to CDN nodes...',
    '✅ Deployment complete!',
  ],
  render: [
    '📦 Packaging backend service...',
    '🔍 Checking environment variables...',
    '🏗️  Building Node.js application...',
    '🧪 Running health checks...',
    '✅ Build successful!',
    '🚀 Deploying to Render...',
    '⏳ Starting web service...',
    '✅ Service is live!',
  ],
  docker: [
    '🐳 Initializing Docker build...',
    '📋 Reading docker-compose.yml...',
    '🏗️  Building frontend image...',
    '🏗️  Building backend image...',
    '🔧 Creating networks...',
    '▶️  Starting containers...',
    '✅ All containers healthy!',
    '🌐 App running on localhost:3000',
  ],
};

export function buildDeployUrl(platform: DeployPlatform, sessionId: string): string {
  const shortId = sessionId.slice(0, 8);
  switch (platform) {
    case 'vercel': return `https://${shortId}-app.vercel.app`;
    case 'render': return `https://${shortId}-api.onrender.com`;
    case 'docker': return 'http://localhost:3000';
  }
}

/**
 * generateDockerCompose — generates a docker-compose.yml string
 * tailored to the generated project structure.
 */
export function generateDockerCompose(appName: string): string {
  const safe = appName.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 20);
  return `version: '3.8'
services:
  frontend:
    build: ./frontend
    ports:
      - '3000:3000'
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:3001/api
    depends_on:
      - backend

  backend:
    build: ./backend
    ports:
      - '3001:3001'
    environment:
      - PORT=3001
      - NODE_ENV=production

networks:
  default:
    name: ${safe}-network
`;
}
