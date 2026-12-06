import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Home from '@/app/page';

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ settings: null, user: null }),
}));

it('explains how the YouTube API key is transmitted and stored', () => {
  render(<Home />);

  expect(screen.getByText(/요청 헤더를 통해 Cloudflare Worker로 전달됩니다/)).toHaveTextContent(
    'API 키는 브라우저에 저장됩니다. 조회 시 요청 헤더를 통해 Cloudflare Worker로 전달됩니다. 로그인한 상태에서 API 키 또는 사용자 설정을 저장하면 키가 Supabase에도 저장될 수 있습니다.'
  );
});

it('only fetches chart results from the main button and searches from the selected tab', async () => {
  const originalFetch = globalThis.fetch;
  const key = 'test-key-for-mocked-requests';
  const fetchMock = jest.fn(async (input: string, _init?: RequestInit) => {
    const pathname = new URL(input, 'http://localhost').pathname;
    const payload = pathname === '/api/categories'
      ? { categories: [] }
      : { videos: [], searchRequests: 1, videoListRequests: 0 };
    return { ok: true, json: async () => payload };
  });
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  localStorage.setItem('yt_api_key', key);
  try {
    render(<Home />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0][0]).toMatch(/^\/api\/categories\?/);
    fireEvent.click(screen.getByRole('button', { name: /인기 차트 조회/ }));
    await screen.findByText(/마지막 조회/);
    expect(fetchMock.mock.calls.map(([url]) => url.split('?')[0])).toEqual([
      '/api/categories', '/api/trending',
    ]);

    fireEvent.click(screen.getByRole('button', { name: /교육 영상/ }));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole('button', { name: /교육 영상 조회/ }));
    await screen.findByText('검색 1회 · 영상 상세 조회 0회');
    fireEvent.click(screen.getByRole('button', { name: /최신광고 TOP 30/ }));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    fireEvent.click(screen.getByRole('button', { name: /광고 영상 조회/ }));
    await screen.findByText('검색 1회 · 영상 상세 조회 0회');

    expect(fetchMock.mock.calls.map(([url]) => url.split('?')[0])).toEqual([
      '/api/categories', '/api/trending', '/api/education', '/api/ads',
    ]);
    for (const [url, init] of fetchMock.mock.calls) {
      expect(url).not.toContain(key);
      expect(new Headers(init?.headers).get('x-youtube-api-key')).toBe(key);
    }
  } finally {
    globalThis.fetch = originalFetch;
    localStorage.removeItem('yt_api_key');
  }
});
