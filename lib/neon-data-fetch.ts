export const fetchWithNeonJwt: typeof fetch = async (input, init) => {
  // The same-origin auth proxy keeps an opaque cookie session. The Data API needs its JWT.
  const session = await fetch('/api/auth/token', { cache: 'no-store' });
  if (!session.ok) throw new Error('로그인 세션을 확인할 수 없습니다.');
  const { token } = await session.json();
  if (typeof token !== 'string' || !token) throw new Error('로그인 세션을 확인할 수 없습니다.');

  const headers = new Headers(init?.headers);
  headers.set('Authorization', `Bearer ${token}`);
  return fetch(input, { ...init, headers });
};
