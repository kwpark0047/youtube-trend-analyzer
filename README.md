# YouTube 트렌드 분석기

YouTube Data API v3를 활용하여 인기 차트 영상, 교육 카테고리 영상, 최신 광고 영상을 분석하는 웹 애플리케이션입니다.

![Next.js](https://img.shields.io/badge/Next.js-16.5.0-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.3.0-38bdf8)
![Neon](https://img.shields.io/badge/Neon-Managed%20Better%20Auth-00e599)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-f48120)

## 기능

### 🔥 YouTube 인기 차트

- 국가별 음악·영화·게임 트렌딩 차트 영상 최대 25/50/100건 조회
- 카테고리 필터, 영상 통계 및 CSV 다운로드
- 실제 결과 수는 선택한 차트와 카테고리에서 반환되는 영상 수에 따라 달라집니다.

### 📚 교육 영상 분석

- 최근 30일에 게시된 교육 카테고리 영상을 누적 조회수순으로 검색합니다.
- 교육·광고 탭은 각 탭의 조회 버튼으로 따로 요청합니다.

### 📺 최신 광고 영상
- 키워드 기반 광고 영상 검색
- 국가별 맞춤 검색 쿼리 (한국: "광고 OR CF", 미국: "commercial OR advertisement" 등)
- 최신순 정렬

### 💬 댓글 분석
- 영상별 댓글 조회
- 댓글 CSV 다운로드
- 댓글 비활성화 영상 처리

### 🔐 사용자 인증
- 이메일/비밀번호 인증
- Google OAuth 인증
- 사용자 설정 저장 (API 키, 기본 국가, 조회 수)

## 설치 방법

### 사전 요구사항
- Node.js 22 이상
- npm 또는 yarn
- YouTube Data API v3 키
- Neon 프로젝트 (로그인 및 계정 설정 저장용)

### 1. 저장소 클론
```bash
git clone https://github.com/kwpark0047/youtube-trend-analyzer.git
cd youtube-trend-analyzer
```

### 2. 의존성 설치
```bash
npm install
```

### 3. 환경 변수 설정
```bash
cp .env.example .env.local
```

`.env.local` 파일을 열어서 다음 변수들을 설정하세요:

```env
# YouTube API 키
NEXT_PUBLIC_YOUTUBE_API_KEY=your_youtube_api_key

# Neon HTTPS 데이터베이스 URL (비밀번호 없는 공개 URL)
NEXT_PUBLIC_NEON_URL=https://ep-example.c-2.us-east-1.aws.neon.tech/neondb
```

### 4. 개발 서버 실행
```bash
npm run dev
```

브라우저에서 http://localhost:3000 으로 접속하세요.

## 환경 변수

| 변수명 | 설명 | 필수 | 기본값 |
|--------|------|------|--------|
| `NEXT_PUBLIC_YOUTUBE_API_KEY` | YouTube Data API v3 키 | Yes | - |
| `NEXT_PUBLIC_NEON_URL` | Managed Better Auth와 Data API의 공통 HTTPS 데이터베이스 URL | 로그인과 계정 설정에 필요 | - |
| `NEON_AUTH_BASE_URL` | Neon 콘솔의 Auth URL | 로그인에 필요 | - |
| `NEON_AUTH_COOKIE_SECRET` | 로그인 쿠키 서명용 비밀값 | 로그인에 필요 | - |

### YouTube API 키 발급 방법
1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. 프로젝트 생성 또는 선택
3. YouTube Data API v3 활성화
4. 인증 정보 → API 키 생성
5. API 키 제한 설정 (YouTube Data API v3만 허용)

### Neon 설정과 기존 데이터 이전

1. [Neon Console](https://console.neon.tech/)에서 Free 프로젝트의 운영 브랜치에 [Data API와 Managed Better Auth](https://neon.com/docs/data-api/get-started)를 켭니다.
2. `neon/migrations/001_user_settings.sql`을 해당 데이터베이스에 적용한 뒤 Data API의 스키마 캐시를 갱신합니다.
3. 운영 사이트의 origin을 [신뢰 도메인](https://neon.com/docs/auth/guides/configure-domains)에 추가하고 운영용 [Google OAuth 자격 증명](https://neon.com/docs/auth/guides/setup-oauth)과 이메일 로그인을 설정합니다. 기존 가입 흐름에서 이메일 링크 인증을 사용하려면 Neon에 발신 이메일 제공자를 설정합니다.
4. Data API URL에서 `.apirest` 호스트 부분과 `/rest/v1` 경로를 제거한 값을 빌드 환경의 `NEXT_PUBLIC_NEON_URL`에 설정합니다. 비밀번호나 관리 API 키는 이 변수에 넣지 않습니다. Neon Auth URL을 `NEON_AUTH_BASE_URL`에 지정하고, `openssl rand -base64 32`로 생성한 비밀값을 `NEON_AUTH_COOKIE_SECRET`에 설정합니다. 운영 Worker에서는 이 두 값을 Wrangler 시크릿으로 등록합니다.
5. 기존 Supabase의 백업이나 연결이 제공되면 계정이 확인된 사용자만 기존 ID와 새 Neon ID를 매핑하여 `user_settings`를 옮깁니다. 확인되지 않은 이메일을 기준으로 설정이나 키를 이전하지 않습니다. 기존 세션은 재사용할 수 없으며, 비밀번호 로그인 복구는 지원되는 계정 이전 방식 또는 비밀번호 재설정으로 검증합니다.

## 배포

### Cloudflare Workers 배포
```bash
# 빌드
npm run build

# Cloudflare Workers 빌드
npm run build:worker

# 로컬 Worker 미리 보기
npm run preview

# 배포
npm run deploy
```

### 환경 변수 설정 (Cloudflare)
Cloudflare 대시보드 → Workers → 설정 → 환경 변수에서 설정하세요.

## 프로젝트 구조

```
youtube-trend-analyzer/
├── app/                          # Next.js App Router
│   ├── api/                      # API 라우트
│   │   ├── trending/             # 인기 차트 영상 조회
│   │   ├── education/            # 교육 영상 조회
│   │   ├── ads/                  # 광고 영상 검색
│   │   ├── categories/           # 카테고리 목록
│   │   └── comments/             # 댓글 조회
│   ├── auth/                     # 인증 콜백
│   ├── page.tsx                  # 메인 페이지
│   └── layout.tsx                # 루트 레이아웃
├── components/                   # React 컴포넌트
│   ├── VideoGrid.tsx             # 영상 그리드
│   ├── VideoCard.tsx             # 영상 카드
│   ├── VideoModal.tsx            # 영상 상세 모달
│   ├── CommentList.tsx           # 댓글 목록
│   ├── EducationTab.tsx          # 교육 탭
│   ├── AdsTab.tsx                # 광고 탭
│   ├── ApiKeyManager.tsx         # API 키 관리
│   ├── RollingBanner.tsx         # 롤링 배너
│   ├── UserMenu.tsx              # 사용자 메뉴
│   ├── AuthModal.tsx             # 인증 모달
│   └── SettingsModal.tsx         # 설정 모달
├── contexts/                     # React Context
│   └── AuthContext.tsx            # 인증 상태 관리
├── lib/                          # 유틸리티 함수
│   ├── youtube.ts                # YouTube API 호출
│   ├── neon.ts                   # Neon 인증과 Data API 클라이언트
│   └── constants.ts              # 상수 정의
├── types/                        # TypeScript 타입
│   └── youtube.ts                # YouTube 관련 타입
└── 설정 파일들
```

## API 엔드포인트

모든 조회 API에 YouTube API 키를 `X-YouTube-API-Key` 요청 헤더로 제공합니다. Cloudflare 및 프록시의 로그 설정에서 이 헤더와 업스트림 `X-Goog-Api-Key` 헤더를 제외하세요.

### GET /api/trending
YouTube 인기 차트 조회

**파라미터:**
- `regionCode` (선택): 국가 코드 (기본: KR)
- `categoryId` (선택): 카테고리 ID
- `maxResults` (선택): 조회 수 (기본: 100)

### GET /api/education
교육 영상 조회

**파라미터:**
- `regionCode` (선택): 국가 코드 (기본: KR)
- `maxResults` (선택): 조회 수 (기본: 30)

### GET /api/ads
최신 광고 영상 검색

**파라미터:**
- `regionCode` (선택): 국가 코드 (기본: KR)
- `maxResults` (선택): 조회 수 (기본: 30)

### GET /api/categories
카테고리 목록 조회

**파라미터:**
- `regionCode` (선택): 국가 코드 (기본: KR)
- `hl` (선택): 언어 (기본: ko)

### GET /api/comments
댓글 조회

**파라미터:**
- `videoId` (필수): 영상 ID
- `maxResults` (선택): 조회 수 (기본: 20)
- `order` (선택): 정렬 순서 (relevance/time)

## 기술적 고려사항

### Quota 관리
교육·광고 탭은 검색 요청 수와 영상 상세 조회 요청 수를 각각 표시합니다.
프로젝트의 할당량은 [Google Cloud Console](https://console.cloud.google.com/apis/dashboard)에서 확인하세요.

### 에러 핸들링
- API 키 오류: 사용자 친화적 에러 메시지
- 네트워크 오류: 재시도 로직
- quota 초과: 경고 메시지 표시
- 댓글 비활성화: 별도 처리

### 보안
- API 키는 로그인한 사용자의 Neon 개인설정에 저장되며, 익명 사용자는 브라우저 세션에서만 관리합니다.
- Neon Data API RLS 정책으로 사용자별 설정을 격리합니다.
- 환경 변수를 통한 시크릿 관리

## 문제 해결

### API 키 오류
```
API 키가 필요합니다.
```
→ API 키를 올바르게 입력했는지 확인하세요.

### Quota 초과
```
 quota has been exceeded
```
→ YouTube API 일일 할당량을 초과했습니다. 내일 다시 시도하거나 quota를 늘리세요.

### 댓글을 가져올 수 없습니다
```
commentsDisabled
```
→ 해당 영상은 댓글이 비활성화되어 있습니다.

## 라이선스

MIT License

## 기여

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 감사의 말

- [YouTube Data API v3](https://developers.google.com/youtube/v3)
- [Next.js](https://nextjs.org/)
- [Supabase](https://supabase.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Cloudflare Workers](https://workers.cloudflare.com/)
