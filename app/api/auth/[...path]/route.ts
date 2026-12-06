import { getCloudflareContext } from '@opennextjs/cloudflare';
import { createNeonAuth } from '@neon/neon-js/auth/next/server';
import type { NextRequest } from 'next/server';

interface AuthBindings {
  NEON_AUTH_BASE_URL?: string;
  NEON_AUTH_COOKIE_SECRET?: string;
}

type AuthMethods = ReturnType<ReturnType<typeof createNeonAuth>['handler']>;
type AuthContext = Parameters<AuthMethods['GET']>[1];

async function proxyAuth(request: NextRequest, context: AuthContext, method: 'GET' | 'POST') {
  let config: AuthBindings = {};
  try {
    const { env } = await getCloudflareContext({ async: true });
    config = env as AuthBindings;
  } catch {
    // Local Next.js development can use .env.local without a Worker binding.
  }

  const baseUrl = config.NEON_AUTH_BASE_URL ?? process.env.NEON_AUTH_BASE_URL;
  const secret = config.NEON_AUTH_COOKIE_SECRET ?? process.env.NEON_AUTH_COOKIE_SECRET;
  if (!baseUrl || !secret) {
    return Response.json({ message: '계정 서비스가 아직 설정되지 않았습니다.' }, { status: 503 });
  }

  const auth = createNeonAuth({ baseUrl, cookies: { secret } });
  return auth.handler()[method](request, context);
}

export function GET(request: NextRequest, context: AuthContext) {
  return proxyAuth(request, context, 'GET');
}

export function POST(request: NextRequest, context: AuthContext) {
  return proxyAuth(request, context, 'POST');
}
