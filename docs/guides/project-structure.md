# 프로젝트 구조 가이드

Next.js 16.2.9 공식 문서 기준 폴더/파일 컨벤션 및 프로젝트 조직 방법을 정리합니다.

> 공식 문서: https://nextjs.org/docs/app/getting-started/project-structure

---

## 최상위 폴더 구조

| 폴더      | 설명                          |
| --------- | ----------------------------- |
| `app/`    | App Router (라우팅 및 페이지) |
| `pages/`  | Pages Router (레거시, 선택적) |
| `public/` | 정적 파일 서빙                |
| `src/`    | 소스 코드 루트 (선택적)       |

---

## 최상위 파일

| 파일                 | 설명                                          |
| -------------------- | --------------------------------------------- |
| `next.config.js`     | Next.js 설정                                  |
| `package.json`       | 의존성 및 스크립트                            |
| `instrumentation.ts` | OpenTelemetry / 계측 파일                     |
| `proxy.ts`           | Next.js 요청 프록시                           |
| `.env`               | 환경 변수 (버전 관리 제외)                    |
| `.env.local`         | 로컬 환경 변수 (버전 관리 제외)               |
| `.env.production`    | 프로덕션 환경 변수 (버전 관리 제외)           |
| `.env.development`   | 개발 환경 변수 (버전 관리 제외)               |
| `eslint.config.mjs`  | ESLint 설정                                   |
| `next-env.d.ts`      | Next.js TypeScript 선언 파일 (버전 관리 제외) |
| `tsconfig.json`      | TypeScript 설정                               |

---

## 라우팅 파일 컨벤션

라우트를 노출하려면 `page` 파일을 추가하고, 공통 UI는 `layout`, 로딩 UI는 `loading`, 에러 처리는 `error`, API는 `route`를 사용합니다.

| 파일           | 확장자              | 역할                            |
| -------------- | ------------------- | ------------------------------- |
| `layout`       | `.js` `.jsx` `.tsx` | 레이아웃 (자식 세그먼트를 감쌈) |
| `page`         | `.js` `.jsx` `.tsx` | 페이지 (공개 라우트)            |
| `loading`      | `.js` `.jsx` `.tsx` | 로딩 UI (Suspense 경계)         |
| `not-found`    | `.js` `.jsx` `.tsx` | 404 UI                          |
| `error`        | `.js` `.jsx` `.tsx` | 에러 UI (Error Boundary)        |
| `global-error` | `.js` `.jsx` `.tsx` | 전역 에러 UI                    |
| `route`        | `.js` `.ts`         | API 엔드포인트                  |
| `template`     | `.js` `.jsx` `.tsx` | 재렌더링되는 레이아웃           |
| `default`      | `.js` `.jsx` `.tsx` | 병렬 라우트 폴백 페이지         |

---

## 중첩 라우트

폴더가 URL 세그먼트를 정의합니다. `page` 또는 `route` 파일이 있어야 해당 경로가 공개됩니다.

```
app/layout.tsx              # 루트 레이아웃 (모든 라우트를 감쌈)
app/blog/layout.tsx         # /blog 하위를 감쌈
app/page.tsx                → /
app/blog/page.tsx           → /blog
app/blog/authors/page.tsx   → /blog/authors
```

---

## 동적 라우트

| 패턴             | 예시                            | 매칭 URL                                        |
| ---------------- | ------------------------------- | ----------------------------------------------- |
| `[segment]`      | `app/blog/[slug]/page.tsx`      | `/blog/my-first-post`                           |
| `[...segment]`   | `app/shop/[...slug]/page.tsx`   | `/shop/clothing`, `/shop/clothing/shirts`       |
| `[[...segment]]` | `app/docs/[[...slug]]/page.tsx` | `/docs`, `/docs/layouts`, `/docs/api-reference` |

값은 `params` prop으로 접근합니다.

---

## 라우트 그룹과 프라이빗 폴더

| 패턴      | 예시 경로                       | URL         | 용도                          |
| --------- | ------------------------------- | ----------- | ----------------------------- |
| `(group)` | `app/(marketing)/page.tsx`      | `/`         | URL에 영향 없이 라우트 조직화 |
| `(group)` | `app/(shop)/cart/page.tsx`      | `/cart`     | 같은 레이아웃 공유            |
| `_folder` | `app/blog/_components/Post.tsx` | 라우팅 불가 | 라우팅 제외 내부 파일         |
| `_folder` | `app/blog/_lib/data.ts`         | 라우팅 불가 | 라우팅 제외 유틸              |

---

## 병렬 라우트 & 인터셉팅 라우트

| 패턴             | 의미                | 주요 사용 사례                       |
| ---------------- | ------------------- | ------------------------------------ |
| `@folder`        | Named slot          | 사이드바 + 메인 콘텐츠               |
| `(.)folder`      | 같은 레벨 인터셉트  | 형제 라우트를 모달로 표시            |
| `(..)folder`     | 부모 레벨 인터셉트  | 부모의 자식 라우트를 오버레이로 표시 |
| `(..)(..)folder` | 두 레벨 위 인터셉트 | 깊은 중첩 오버레이                   |
| `(...)folder`    | 루트에서 인터셉트   | 임의 라우트를 현재 뷰에 표시         |

---

## 메타데이터 파일 컨벤션

### 앱 아이콘

| 파일         | 확장자                              | 역할                            |
| ------------ | ----------------------------------- | ------------------------------- |
| `favicon`    | `.ico`                              | 파비콘                          |
| `icon`       | `.ico` `.jpg` `.jpeg` `.png` `.svg` | 앱 아이콘                       |
| `icon`       | `.js` `.ts` `.tsx`                  | 코드로 생성하는 앱 아이콘       |
| `apple-icon` | `.jpg` `.jpeg` `.png`               | Apple 앱 아이콘                 |
| `apple-icon` | `.js` `.ts` `.tsx`                  | 코드로 생성하는 Apple 앱 아이콘 |

### OG / Twitter 이미지

| 파일              | 확장자                       | 역할                           |
| ----------------- | ---------------------------- | ------------------------------ |
| `opengraph-image` | `.jpg` `.jpeg` `.png` `.gif` | OG 이미지                      |
| `opengraph-image` | `.js` `.ts` `.tsx`           | 코드로 생성하는 OG 이미지      |
| `twitter-image`   | `.jpg` `.jpeg` `.png` `.gif` | Twitter 이미지                 |
| `twitter-image`   | `.js` `.ts` `.tsx`           | 코드로 생성하는 Twitter 이미지 |

### SEO

| 파일      | 확장자      | 역할                        |
| --------- | ----------- | --------------------------- |
| `sitemap` | `.xml`      | 사이트맵 파일               |
| `sitemap` | `.js` `.ts` | 코드로 생성하는 사이트맵    |
| `robots`  | `.txt`      | robots 파일                 |
| `robots`  | `.js` `.ts` | 코드로 생성하는 robots 파일 |

---

## 컴포넌트 렌더링 계층

특수 파일들은 아래 순서로 중첩 렌더링됩니다:

```
layout.js
  template.js
    error.js         ← React Error Boundary
      loading.js     ← React Suspense Boundary
        not-found.js ← React Error Boundary (Not Found)
          page.js 또는 중첩 layout.js
```

---

## 프로젝트 조직 전략

Next.js는 파일 조직에 대해 **의견 없음(unopinionated)** 입니다. 아래 세 가지 전략 중 팀에 맞는 방식을 선택하고 **일관성**을 유지하세요.

### 전략 1: app 외부에 프로젝트 파일 보관

`app/`은 라우팅 전용으로만 사용하고, 모든 공유 코드는 루트에 배치합니다.

```
components/
lib/
app/
  layout.tsx
  page.tsx
  blog/
    page.tsx
```

### 전략 2: app 내부 최상위 폴더에 보관

모든 코드를 `app/` 루트 아래에 배치합니다.

```
app/
  components/
  lib/
  layout.tsx
  page.tsx
  blog/
    page.tsx
```

### 전략 3: 기능/라우트별로 분리

전역 공유 코드는 `app/` 루트에, 특정 라우트용 코드는 해당 라우트 세그먼트 안에 배치합니다.

```
app/
  components/    ← 전역 공유
  lib/           ← 전역 유틸
  layout.tsx
  page.tsx
  dashboard/
    _components/ ← dashboard 전용
    page.tsx
```

---

## 이 프로젝트의 구조

이 프로젝트는 **전략 1** (app 외부에 공유 코드 배치)을 따릅니다.

```
nextjs-supabase-app/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── sign-up/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   ├── update-password/page.tsx
│   │   ├── confirm/route.ts
│   │   ├── sign-up-success/page.tsx
│   │   └── error/page.tsx
│   └── protected/
│       ├── layout.tsx
│       └── page.tsx
├── components/
│   └── ui/           # shadcn/ui 기반 기본 UI 컴포넌트
├── lib/
│   ├── supabase/
│   │   ├── client.ts # 클라이언트 컴포넌트용
│   │   └── server.ts # 서버 컴포넌트/액션/라우트 핸들러용
│   ├── utils.ts
│   └── database.types.ts
├── docs/
│   └── guides/
└── public/
```

---

## 라우트 그룹 활용 패턴

### URL에 영향 없이 라우트 조직화

```
app/
  (marketing)/
    page.tsx         → /
    about/page.tsx   → /about
  (shop)/
    cart/page.tsx    → /cart
    account/page.tsx → /account
```

### 특정 라우트에만 레이아웃 적용

```
app/
  (shop)/
    layout.tsx       ← cart, account만 이 레이아웃 공유
    cart/page.tsx    → /cart
    account/page.tsx → /account
  checkout/page.tsx  → /checkout (레이아웃 적용 안 됨)
```

### 특정 라우트에만 loading 스켈레톤 적용

```
app/
  dashboard/
    (overview)/
      loading.tsx    ← overview만 이 로딩 UI 사용
      page.tsx       → /dashboard
    settings/page.tsx → /dashboard/settings (loading.tsx 없음)
```

### 여러 루트 레이아웃

최상위 `layout.tsx`를 제거하고 각 그룹에 `layout.tsx`를 추가합니다. 각 루트 레이아웃에는 반드시 `<html>`과 `<body>` 태그가 있어야 합니다.

```
app/
  (marketing)/
    layout.tsx  ← 자체 루트 레이아웃 (<html>, <body> 포함)
    page.tsx
  (app)/
    layout.tsx  ← 자체 루트 레이아웃 (<html>, <body> 포함)
    dashboard/page.tsx
```

---

## 파일 네이밍 컨벤션

| 대상        | 규칙                            | 예시                                   |
| ----------- | ------------------------------- | -------------------------------------- |
| 파일명      | `kebab-case`                    | `login-form.tsx`, `user-profile.tsx`   |
| 컴포넌트명  | `PascalCase`                    | `LoginForm`, `UserProfile`             |
| 폴더명      | `kebab-case` 또는 라우팅 컨벤션 | `user-settings/`, `(auth)/`, `[slug]/` |
| 변수/함수명 | `camelCase`                     | `getUserProfile`, `handleSubmit`       |

---

## 경로 별칭

상대 경로 대신 반드시 `@/` 별칭을 사용합니다.

```typescript
// 올바른 방법
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'

// 금지
import { Button } from '../../../components/ui/button'
```

---

## 콜로케이션

`app/` 디렉터리 안에 `page.tsx` 또는 `route.ts`가 없으면 해당 폴더는 라우팅되지 않습니다. 따라서 관련 컴포넌트와 유틸리티를 라우트 세그먼트 안에 안전하게 배치할 수 있습니다.

```
app/
  dashboard/
    _components/    # 라우팅 불가 (프라이빗 폴더)
      chart.tsx
    page.tsx        # /dashboard 라우트
```

프라이빗 폴더(`_folder`)는 라우팅 시스템에서 완전히 제외되어 URL로 접근할 수 없습니다.
