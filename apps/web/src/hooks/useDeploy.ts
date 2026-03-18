import { useProjectStore } from '@/lib/store';
import { deployApi } from '@/lib/api';

type Platform = 'vercel' | 'render' | 'docker';

/**
 * useDeploy — handles deployment to Vercel, Render, or Docker
 * with simulated streaming logs.
 */
export function useDeploy() {
  const { sessionId, setDeploymentUrls, deploymentUrls, addDeployLog, clearDeployLogs } = useProjectStore();

  async function deploy(platform: Platform) {
    if (!sessionId) return;
    clearDeployLogs();

    const logSets: Record<Platform, string[]> = {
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

    // Stream logs with delay
    const messages = logSets[platform];
    for (let i = 0; i < messages.length; i++) {
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
      addDeployLog(messages[i]);
    }

    const fn = deployApi[platform];
    const res = await fn(sessionId);
    setDeploymentUrls({ ...deploymentUrls, [platform]: res.data.url });
    addDeployLog(`🎉 Successfully deployed to ${res.data.url}`);

    return res.data;
  }

  return { deploy };
}
