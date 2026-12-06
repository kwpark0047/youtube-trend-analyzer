/** @jest-environment node */
import { fetchWithNeonJwt } from '@/lib/neon-data-fetch';

afterEach(() => jest.restoreAllMocks());

test('uses the cookie session JWT for a Data API write', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ token: 'data-api-jwt' }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));

  await expect(fetchWithNeonJwt('https://example.com/settings', {
    method: 'POST',
    headers: { authorization: 'Bearer opaque-session', 'Content-Type': 'application/json' },
    body: '{}',
  })).resolves.toHaveProperty('status', 204);

  expect(fetch).toHaveBeenNthCalledWith(1, '/api/auth/token', { cache: 'no-store' });
  const [url, request] = fetch.mock.calls[1];
  expect(url).toBe('https://example.com/settings');
  expect(request).toMatchObject({ method: 'POST', body: '{}' });
  const headers = new Headers(request?.headers);
  expect(headers.get('Authorization')).toBe('Bearer data-api-jwt');
  expect(headers.get('Content-Type')).toBe('application/json');
});

test('does not send a Data API request after the session expires', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(new Response(null, { status: 401 }));

  await expect(fetchWithNeonJwt('https://example.com/settings'))
    .rejects.toThrow('로그인 세션을 확인할 수 없습니다.');
  expect(fetch).toHaveBeenCalledTimes(1);
});

test('replaces authorization when the SDK passes a Request object', async () => {
  const fetch = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ token: 'data-api-jwt' }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }));
  const input = new Request('https://example.com/settings', {
    method: 'PATCH',
    headers: { Authorization: 'Bearer opaque-session', 'Content-Type': 'application/json' },
    body: '{}',
  });

  await expect(fetchWithNeonJwt(input)).resolves.toHaveProperty('status', 204);
  const [, request] = fetch.mock.calls[1];
  expect(new Headers(request?.headers).get('Authorization')).toBe('Bearer data-api-jwt');
});
