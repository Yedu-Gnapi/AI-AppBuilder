import { NextResponse } from 'next/server';

/**
 * GET /api/health
 * Simple health check for the Next.js frontend.
 * The real API lives in apps/api (Express on port 4000).
 */
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'ai-app-builder-web',
    timestamp: new Date().toISOString(),
  });
}
