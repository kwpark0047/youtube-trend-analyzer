/** @jest-environment node */

import { NextRequest } from 'next/server';
import { GET as education } from '@/app/api/education/route';
import { GET as trending } from '@/app/api/trending/route';
import { GET as categories } from '@/app/api/categories/route';
import { GET as ads } from '@/app/api/ads/route';
import { GET as comments } from '@/app/api/comments/route';

const key = 'test-key-for-mocked-requests';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

it.each([trending, categories, education, ads, comments])(
  'requires the key header and does not accept a key in the URL',
  async (route) => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    const fetchMock = jest.spyOn(globalThis, 'fetch');
    const response = await route(new NextRequest('http://localhost/api/test?apiKey=' + key));
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  }
);

it('uses the popularity chart and sends the key upstream only as a header', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ items: [{ id: 'chart-video' }] }));
  const response = await trending(new NextRequest('http://localhost/api/trending?maxResults=25', {
    headers: { 'x-youtube-api-key': key },
  }));

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ videos: [{ id: 'chart-video', rank: 1 }], total: 1 });
  const [input, init] = fetchMock.mock.calls[0];
  const url = new URL(String(input));
  expect(url.searchParams.get('chart')).toBe('mostPopular');
  expect(url.searchParams.has('key')).toBe(false);
  expect(new Headers(init?.headers).get('x-goog-api-key')).toBe(key);
});

it('searches a rolling 30-day education window and ranks results in search order', async () => {
  jest.useFakeTimers().setSystemTime(new Date('2026-12-05T00:00:00Z'));
  const publishedAt = '2026-11-20T00:00:00Z';
  const fetchMock = jest.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(Response.json({ items: ['first', 'second', 'old'].map((id) => ({ id: { videoId: id } })) }))
    .mockResolvedValueOnce(Response.json({
      items: [
        { id: 'second', snippet: { categoryId: '27', publishedAt } },
        { id: 'old', snippet: { categoryId: '27', publishedAt: '2025-01-01T00:00:00Z' } },
        { id: 'first', snippet: { categoryId: '27', publishedAt } },
      ],
    }));

  const response = await education(new NextRequest('http://localhost/api/education', {
    headers: { 'x-youtube-api-key': key },
  }));

  const url = new URL(String(fetchMock.mock.calls[0][0]));
  expect(url.pathname).toBe('/youtube/v3/search');
  expect(Object.fromEntries(url.searchParams)).toMatchObject({
    videoCategoryId: '27',
    order: 'viewCount',
    maxResults: '30',
    publishedAfter: '2026-11-05T00:00:00.000Z',
  });
  const data = await response.json();
  expect(data).toMatchObject({ total: 2, searchRequests: 1, videoListRequests: 1 });
  expect(data.videos.map(({ id, rank }: { id: string; rank: number }) => [id, rank])).toEqual([
    ['first', 1], ['second', 2],
  ]);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it('skips video details when an education search has no matches', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({ items: [] }));
  const response = await education(new NextRequest('http://localhost/api/education', {
    headers: { 'x-youtube-api-key': key },
  }));

  expect(await response.json()).toMatchObject({
    videos: [], searchRequests: 1, videoListRequests: 0, warning: expect.any(String),
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('keeps raw upstream errors out of logs and error responses', async () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json({
    error: { message: 'upstream request failed for ' + key },
  }, { status: 500 }));
  const response = await trending(new NextRequest('http://localhost/api/trending', {
    headers: { 'x-youtube-api-key': key },
  }));

  expect(response.status).toBe(500);
  expect(await response.text()).not.toContain(key);
  expect(log).toHaveBeenCalledWith('YouTube API request failed', { status: 500 });
  expect(JSON.stringify(log.mock.calls)).not.toContain(key);
});
