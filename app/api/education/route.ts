import { NextRequest } from 'next/server';
import { fetchVideosByIds, searchVideosByCategory } from '@/lib/youtube';
import { validateApiKey, validateRegionCode, validateMaxResults } from '@/lib/errors';
import { handleApiError } from '@/lib/api-errors';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const apiKey = request.headers.get('x-youtube-api-key');
    const regionCode = searchParams.get('regionCode') || 'KR';
    const maxResults = validateMaxResults(searchParams.get('maxResults') ?? '30', 50);
    validateApiKey(apiKey);

    if (!validateRegionCode(regionCode)) {
      return Response.json({ error: '지원하지 않는 국가 코드입니다.' }, { status: 400 });
    }

    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const publishedAfter = new Date(cutoff).toISOString();
    const ids = await searchVideosByCategory(apiKey, regionCode, '27', maxResults, 'viewCount', publishedAfter);
    const idsInOrder = [...new Set(ids)].slice(0, maxResults);
    const details = idsInOrder.length ? await fetchVideosByIds(apiKey, idsInOrder) : [];
    const byId = new Map(details.map((video) => [video.id, video]));
    const videos = idsInOrder
      .flatMap((id) => {
        const video = byId.get(id);
        return video && video.snippet.categoryId === '27' && Date.parse(video.snippet.publishedAt) >= cutoff
          ? [video]
          : [];
      })
      .map((video, index) => ({ ...video, rank: index + 1 }));

    return Response.json({
      videos,
      total: videos.length,
      searchRequests: 1,
      videoListRequests: idsInOrder.length ? 1 : 0,
      warning: videos.length === 0 ? '최근 30일에 게시된 교육 카테고리 영상을 찾을 수 없습니다.' : undefined,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
