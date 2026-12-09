# Graph Report - youtube-trend-analyzer  (2026-12-09)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 266 nodes · 538 edges · 13 communities (9 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7707c30f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- lib/youtube.ts
- app/page.tsx
- package.json
- next
- compilerOptions
- [...path]/route.ts
- scripts
- AuthProvider
- neon.ts
- env.ts
- next.config.mjs
- postcss.config.mjs
- 001_user_settings.sql

## God Nodes (most connected - your core abstractions)
1. `next` - 20 edges
2. `react` - 16 edges
3. `compilerOptions` - 16 edges
4. `Video` - 15 edges
5. `formatNumber()` - 14 edges
6. `Home()` - 14 edges
7. `validateApiKey()` - 13 edges
8. `scripts` - 13 edges
9. `VideoModal()` - 12 edges
10. `handleApiError()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Props` --references--> `Video`  [EXTRACTED]
  components/AdsTab.tsx → types/youtube.ts
- `Props` --references--> `Video`  [EXTRACTED]
  components/RollingBanner.tsx → types/youtube.ts
- `Props` --references--> `Video`  [EXTRACTED]
  components/VideoCard.tsx → types/youtube.ts
- `Props` --references--> `Video`  [EXTRACTED]
  components/VideoGrid.tsx → types/youtube.ts
- `Props` --references--> `Video`  [EXTRACTED]
  components/VideoModal.tsx → types/youtube.ts

## Import Cycles
- None detected.

## Communities (13 total, 4 thin omitted)

### Community 0 - "lib/youtube.ts"
Cohesion: 0.07
Nodes (46): handleDownloadCSV(), AdsTab(), handleDownload(), FilterKey, getDurationSeconds(), Props, SortKey, CommentList() (+38 more)

### Community 1 - "app/page.tsx"
Cohesion: 0.08
Nodes (29): Home(), Tab, TabButton(), ApiKeyManager(), Props, AuthModal(), Mode, Props (+21 more)

### Community 2 - "package.json"
Cohesion: 0.07
Nodes (37): config, devDependencies, autoprefixer@^10.0.1, eslint@^10, eslint-config-next@^16.5.0, jest@^30.4.2, jest-environment-jsdom@^30.4.1, postcss@^8 (+29 more)

### Community 3 - "next"
Cohesion: 0.20
Nodes (22): AD_QUERIES, GET(), GET(), GET(), GET(), GET(), handleApiError(), parseYouTubeError() (+14 more)

### Community 4 - "compilerOptions"
Cohesion: 0.11
Nodes (17): AuthBindings, AuthContext, AuthMethods, GET(), POST(), proxyAuth(), fetchWithNeonJwt(), neonClient (+9 more)

### Community 5 - "[...path]/route.ts"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "scripts"
Cohesion: 0.15
Nodes (13): scripts, build, build:worker, cf-typegen, deploy, dev, lint, preview (+5 more)

### Community 7 - "AuthProvider"
Cohesion: 0.22
Nodes (3): metadata, RootLayout(), AuthProvider()

### Community 8 - "neon.ts"
Cohesion: 0.40
Nodes (4): getEnvVar(), getYouTubeApiKey(), optionalEnvVars, requiredEnvVars

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `next` to `lib/youtube.ts`, `app/page.tsx`, `package.json`, `compilerOptions`, `AuthProvider`?**
  _High betweenness centrality (0.238) - this node is a cross-community bridge._
- **Should `lib/youtube.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07320024198427103 - nodes in this community are weakly interconnected._
- **Why does `react` connect `app/page.tsx` to `lib/youtube.ts`, `package.json`, `compilerOptions`?**
  _High betweenness centrality (0.163) - this node is a cross-community bridge._
- **Should `app/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07632850241545894 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06620209059233449 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10507246376811594 - nodes in this community are weakly interconnected._