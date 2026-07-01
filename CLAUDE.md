# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Project Context

- PRD 문서: @docs/PRD.md
- 개발 로드맵: @docs/ROADMAP.md

## 개발 명령어

```bash
npm run dev           # 개발 서버 시작 (localhost:3000)
npm run build         # 프로덕션 빌드 (TypeScript 타입 체크 포함)
npm run start         # 프로덕션 서버 실행
npm run lint          # ESLint 검사
npm run lint:fix      # ESLint 자동 수정
npm run format        # Prettier 포맷 적용 (전체 파일)
npm run format:check  # Prettier 포맷 검사
npm run type:check    # TypeScript 타입 체크 (tsc --noEmit)
```

### shadcn/ui 컴포넌트 추가

```bash
npx shadcn@latest add [component-name]
```

### Supabase TypeScript 타입 재생성

```bash
npx supabase gen types typescript --project-id [PROJECT_ID] > lib/database.types.ts
```

## 환경 변수

`.env.local` 파일에 다음을 설정해야 합니다:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

`lib/utils.ts`의 `hasEnvVars`가 이 변수들이 설정되었는지 확인하며, 미설정 시 UI에 경고를 표시합니다.

## 아키텍처 개요

Next.js 16 App Router + Supabase 인증 스타터 킷입니다.

### 라우팅 구조

```
app/
├── page.tsx                    # 홈 (공개)
├── layout.tsx                  # 루트 레이아웃 (ThemeProvider)
├── auth/                       # 인증 플로우
│   ├── login/page.tsx
│   ├── sign-up/page.tsx
│   ├── forgot-password/page.tsx
│   ├── update-password/page.tsx
│   ├── confirm/route.ts        # 이메일 확인 Route Handler
│   ├── sign-up-success/page.tsx
│   └── error/page.tsx
└── protected/                  # 인증 필요 영역
    ├── layout.tsx              # 네비게이션 바 포함
    └── page.tsx                # 사용자 정보 표시
```

`app/protected/page.tsx`는 `supabase.auth.getClaims()`로 인증을 확인하고, 미인증 시 `/auth/login`으로 리디렉션합니다.

### Supabase 클라이언트 패턴

두 가지 클라이언트가 있으며 **용도에 따라 반드시 구분해서 사용**해야 합니다:

- `lib/supabase/server.ts` — Server Components, Server Actions, Route Handlers에서 사용. 매 함수 호출마다 새 인스턴스를 생성 (전역 변수에 저장 금지)
- `lib/supabase/client.ts` — `'use client'` 컴포넌트에서 사용

### 데이터베이스 타입

`lib/database.types.ts`에 Supabase 스키마가 TypeScript 타입으로 정의되어 있습니다. 현재 `profiles` 테이블이 정의되어 있습니다. 두 클라이언트 모두 `Database` 타입 제네릭으로 타입 안전성을 확보합니다.

## 개발 규칙

### Server vs Client Components

- **기본은 Server Component** — `'use client'`는 상태, 이벤트 핸들러가 필요한 경우에만 사용
- Next.js 16에서 `params`, `searchParams`, `cookies()`, `headers()`는 모두 **async**로 처리해야 합니다
- `app/protected/` 내 데이터 패칭은 Server Component에서 처리하고, `<Suspense>`로 감쌉니다

### 파일 네이밍

- 파일명: `kebab-case` (예: `login-form.tsx`)
- 컴포넌트명: `PascalCase` (예: `LoginForm`)
- 경로 별칭 `@/` 사용 필수 (상대 경로 금지)

### 컴포넌트 구조

- `components/ui/` — shadcn/ui 기반 기본 UI 컴포넌트 (비즈니스 로직 없음)
- `components/` 루트 — 인증 폼, 버튼 등 앱별 컴포넌트
- `components/tutorial/` — 튜토리얼용 컴포넌트 (개발 참고용)

### Import 순서

Prettier가 저장 시 자동 정렬합니다. 순서: React/React-DOM → Next.js → 외부 패키지 → `@/` 내부 경로 → 상대 경로

### Named Export 원칙

페이지 컴포넌트는 `default export`, 나머지는 `named export` 사용합니다.

## 개발 도구

| 도구        | 설정 파일             | 역할                                                                        |
| ----------- | --------------------- | --------------------------------------------------------------------------- |
| ESLint      | `eslint.config.mjs`   | `next/core-web-vitals` + `next/typescript` + `@typescript-eslint` 추가 규칙 |
| Prettier    | `prettier.config.mjs` | 코드 포맷터 — Tailwind 클래스 자동 정렬, import 순서 정렬                   |
| Husky       | `.husky/pre-commit`   | Git pre-commit 훅 — 커밋 전 lint-staged 자동 실행                           |
| lint-staged | `package.json`        | 변경된 파일에만 ESLint + Prettier 실행 (커밋 속도 최적화)                   |

**pre-commit 동작:** `*.{ts,tsx}` → ESLint --fix → Prettier, `*.{js,mjs,json,css,md}` → Prettier

**주의:** `tsc --noEmit`은 pre-commit에서 실행하지 않음. 전체 타입 체크는 `npm run type:check` 또는 `npm run build`에서 수행.

## 가이드 문서

상세 패턴 및 규칙은 `docs/guides/`를 참조하세요:

- `project-structure.md` — 폴더 구조 및 네이밍 규칙
- `component-patterns.md` — 컴포넌트 설계 패턴 (Composition, Server/Client 분리, 성능 최적화)
- `nextjs-16.md` — Next.js 16 특화 규칙 (async request APIs, proxy.ts 등)
- `styling-guide.md` — Tailwind CSS 스타일링 가이드
- `forms-react-hook-form.md` — 폼 처리 가이드
- `ui-ux-design-guide.md` — UI/UX 디자인 가이드 (Mobile First, 상태 배지, 페이지별 레이아웃, 공통 패턴)
