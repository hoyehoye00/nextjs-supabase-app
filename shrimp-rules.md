# AI Agent 개발 가이드라인

## 1. 프로젝트 개요

- **앱명:** 모임 이벤트 관리 웹 MVP
- **목적:** 소규모 친구 모임의 참여자 모집, 입금 관리, 공지 전달을 하나의 웹에서 처리
- **스택:** Next.js 15 (App Router) · React 19 · TypeScript 5 · Supabase (Auth + DB) · shadcn/ui · Tailwind CSS
- **현재 단계:** Phase 1 (더미 데이터로 전체 UI 먼저 완성 → Phase 2에서 DB 연동)

---

## 2. 디렉토리 구조 및 파일 위치 규칙

### 라우트 위치

```
app/
├── auth/                         # 인증 플로우 (로그인/회원가입/비밀번호)
│   ├── login/page.tsx
│   ├── sign-up/page.tsx
│   ├── forgot-password/page.tsx
│   ├── update-password/page.tsx
│   ├── callback/route.ts         # Google OAuth 콜백 처리
│   ├── confirm/route.ts          # 이메일 확인 Route Handler
│   ├── sign-up-success/page.tsx
│   └── error/page.tsx
├── dashboard/                    # 내 모임 목록 (인증 필요)
│   ├── layout.tsx                # 인증 검사 + 공통 헤더/네비
│   └── page.tsx
├── events/
│   ├── new/page.tsx              # 이벤트 생성
│   └── [eventId]/
│       ├── page.tsx              # 이벤트 상세
│       ├── edit/page.tsx         # 이벤트 수정 (주최자 전용)
│       ├── manage/page.tsx       # 참여자·정산 관리 (주최자 전용)
│       └── announcements/page.tsx
└── protected/page.tsx            # 임시 보호 페이지 → 향후 /dashboard 리디렉션으로 교체
```

### 라이브러리 위치

```
lib/
├── supabase/
│   ├── server.ts     # Server Component / Action / Route Handler 전용
│   └── client.ts     # 'use client' 컴포넌트 전용
├── database.types.ts # Supabase 타입 (npx supabase gen types 로 재생성)
├── utils.ts          # cn() 유틸 등
├── mock/             # Phase 1 더미 데이터 (Phase 2에서 제거)
│   ├── events.ts
│   ├── participants.ts
│   ├── announcements.ts
│   └── index.ts
└── validations/      # Zod 스키마
    └── event.ts      # 이벤트 생성/수정 폼 스키마
```

### Server Action 위치

- **규칙:** Server Action은 `app/[route]/actions.ts`에 위치
- 예시: 이벤트 관련 → `app/events/actions.ts`
- 예시: 이벤트별 → `app/events/[eventId]/actions.ts`

### 컴포넌트 위치

```
components/
├── ui/                 # shadcn/ui 기본 컴포넌트만 (비즈니스 로직 없음)
├── tutorial/           # 튜토리얼용 (수정 금지, 참고만)
└── *.tsx               # 앱별 컴포넌트 (인증 폼, 버튼 등)
```

---

## 3. Supabase 클라이언트 사용 규칙

### 선택 기준

| 사용 위치                      | 사용할 클라이언트                           |
| ------------------------------ | ------------------------------------------- |
| Server Component               | `lib/supabase/server.ts`의 `createClient()` |
| Server Action (`'use server'`) | `lib/supabase/server.ts`의 `createClient()` |
| Route Handler (`route.ts`)     | `lib/supabase/server.ts`의 `createClient()` |
| `'use client'` 컴포넌트        | `lib/supabase/client.ts`의 `createClient()` |

### 필수 규칙

- **서버 클라이언트는 전역 변수에 저장 금지** — 함수 호출마다 새 인스턴스 생성 (`const supabase = await createClient()`)
- 서버 클라이언트 import 경로: `@/lib/supabase/server`
- 브라우저 클라이언트 import 경로: `@/lib/supabase/client`

---

## 4. Server vs Client Component 결정 규칙

### 결정 트리

```
데이터 패칭이 필요한가?
  → YES: Server Component 사용

상태(useState) 또는 이벤트 핸들러가 필요한가?
  → YES: 'use client' 추가
  → NO: Server Component 유지

브라우저 API (window, navigator, localStorage)가 필요한가?
  → YES: 'use client' 추가
```

### 패턴

- `app/protected/` 및 `app/dashboard/` 내 데이터 패칭 → Server Component + `<Suspense>` 래핑
- 폼 컴포넌트 → `'use client'` (useState, 이벤트 핸들러 필요)
- 초대 링크 복사 버튼 (`navigator.clipboard`) → `'use client'`

---

## 5. 인증 및 라우트 보호 규칙

### 인증 확인 방법

```typescript
// Server Component에서 인증 확인
const supabase = await createClient();
const { data: claimsData, error } = await supabase.auth.getClaims();
if (error || !claimsData?.claims) {
  redirect("/auth/login");
}
```

- **`middleware.ts` 사용 금지** — 페이지 레벨 Server Component에서 직접 인증 확인
- 비인증 접근 시 `redirect("/auth/login")` 호출

### next 파라미터 처리

- 비로그인 상태로 이벤트 접근 시: `/auth/login?next=/events/[id]`로 리디렉션
- `app/auth/callback/route.ts`에서 `?next=` 파라미터 처리 → 로그인 완료 후 원래 URL 복귀

### 주최자 권한 검증

- 주최자 전용 페이지 (`edit/`, `manage/`)에서 server-side 검증 필수
- 비주최자 접근 시 이벤트 상세 페이지로 리디렉션

---

## 6. DB 타입 및 스키마 관리 규칙

### 타입 파일 위치

- `lib/database.types.ts` — Supabase 타입 정의 (자동 생성 파일, 직접 수정 금지)

### 타입 재생성 명령어

```bash
npx supabase gen types typescript --project-id [PROJECT_ID] > lib/database.types.ts
```

### 동시 수정 필요 상황

| 작업                          | 함께 수정해야 할 파일                          |
| ----------------------------- | ---------------------------------------------- |
| DB 테이블 추가/변경           | `lib/database.types.ts` 재생성 필수            |
| Phase 2: 실제 DB 연동         | `lib/mock/` 파일 제거, 해당 컴포넌트 쿼리 교체 |
| Supabase 마이그레이션 적용 후 | 반드시 타입 재생성 실행                        |

### 현재 DB 스키마 (Phase 1)

- `profiles` 테이블만 존재 (id, full_name, email, avatar_url, bio, website, created_at, updated_at)

### Phase 2에서 추가될 테이블

- `events` (organizer_id, title, event_date, location_name, location_url, max_capacity, fee_amount, fee_account, description, status)
- `event_participants` (event_id, user_id, status, payment_status, payment_reported_at, payment_confirmed_at)
- `announcements` (event_id, author_id, title, content, is_pinned)

---

## 7. 파일 네이밍 및 컴포넌트 규칙

### 네이밍

- **파일명:** `kebab-case` (예: `login-form.tsx`, `event-card.tsx`)
- **컴포넌트명:** `PascalCase` (예: `LoginForm`, `EventCard`)
- **변수/함수명:** `camelCase`

### Export 원칙

- **페이지 컴포넌트 (`page.tsx`, `layout.tsx`):** `default export`
- **나머지 모든 컴포넌트/함수:** `named export`

### Import 경로

- `@/` 경로 별칭 필수 사용 (상대 경로 금지)
- 올바른 예: `import { Button } from "@/components/ui/button"`
- 금지 예: `import { Button } from "../../components/ui/button"`

---

## 8. 폼 처리 규칙

### 기술 스택

- **폼 라이브러리:** react-hook-form (아직 미설치 시 `npm install react-hook-form zod @hookform/resolvers`)
- **유효성 검사:** Zod 스키마 (`lib/validations/` 폴더)

### 패턴

```
lib/validations/event.ts     # Zod 스키마 정의
components/event-form.tsx    # 'use client' 폼 컴포넌트
app/events/actions.ts        # Server Action
```

### Phase 1 폼 처리

- Phase 1에서는 폼 UI만 구현 (제출 동작 없음 또는 콘솔 출력만)
- Zod 스키마는 실제 DB 타입과 동일한 구조로 미리 정의

---

## 9. Server Action 작성 규칙

### 위치 및 파일명

- `app/events/actions.ts` — 이벤트 생성/수정/취소
- `app/events/[eventId]/actions.ts` — 참여 신청/취소, 입금 신고, 입금 확인

### 구조 패턴

```typescript
"use server";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function actionName(formData: FormData) {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims) redirect("/auth/login");
  // ... 로직
}
```

### 규칙

- Server Action 파일 상단에 `"use server"` 지시어 필수
- 모든 Server Action에서 인증 검사 후 로직 실행
- 에러 시 sonner toast 사용 (Phase 2 연동 시)
- 성공 시 `redirect()` 또는 `revalidatePath()` 호출

---

## 10. shadcn/ui 컴포넌트 규칙

### 설치 방법

```bash
npx shadcn@latest add [component-name]
```

### 설치 위치

- 자동으로 `components/ui/` 하위에 배치됨
- 설치된 컴포넌트 직접 수정 금지 (shadcn 재설치 시 덮어씌워짐)

### 현재 설치된 컴포넌트

badge, button, card, checkbox, dropdown-menu, input, label

### Phase 1 Task 003에서 추가 예정

textarea, select, dialog, sonner, separator, avatar, skeleton, table

---

## 11. 다중 파일 동시 수정 규칙

| 변경 사항                                                             | 함께 수정해야 할 파일                                           |
| --------------------------------------------------------------------- | --------------------------------------------------------------- |
| DB 스키마 변경 (테이블 추가/수정)                                     | `lib/database.types.ts` 재생성 후 관련 컴포넌트 타입 업데이트   |
| 더미 데이터 타입 변경 (`lib/mock/*.ts`)                               | 해당 더미 데이터를 사용하는 모든 컴포넌트                       |
| Zod 스키마 변경 (`lib/validations/*.ts`)                              | 해당 스키마를 사용하는 폼 컴포넌트 및 Server Action             |
| 라우트 추가 (`app/[route]/page.tsx`)                                  | `app/dashboard/layout.tsx`의 네비게이션 링크 업데이트 여부 확인 |
| `components/login-form.tsx` → `components/social-login-form.tsx` 교체 | `app/auth/login/page.tsx`의 import 경로 업데이트                |

---

## 12. Next.js 15 특화 규칙

- `params`, `searchParams` — **반드시 `await`** 처리
  ```typescript
  export default async function Page({
    params,
  }: {
    params: Promise<{ eventId: string }>;
  }) {
    const { eventId } = await params;
  }
  ```
- `cookies()`, `headers()` — **반드시 `await`** 처리
- Server Component에서 비동기 데이터 패칭 후 `<Suspense>`로 래핑

---

## 13. AI 의사결정 기준

### Supabase 클라이언트 선택

```
파일에 'use client'가 있는가?
  → YES: lib/supabase/client.ts 사용
  → NO: lib/supabase/server.ts 사용 (await 필수)
```

### 컴포넌트 위치 결정

```
shadcn 기본 UI 요소인가?
  → YES: components/ui/ 에 설치
  → NO: 비즈니스 로직 포함 시 components/ 루트에 위치
```

### Phase 1 vs Phase 2 구분

```
현재 Phase 1인가?
  → YES: DB 연동 없이 lib/mock/ 더미 데이터로 UI만 구현
  → Phase 2: lib/mock/ 제거하고 실제 Supabase 쿼리로 교체
```

### 인증이 필요한 라우트 추가 시

- `app/dashboard/` 하위 라우트 → `layout.tsx`에서 인증 검사 (상속됨)
- 개별 페이지에 인증 필요 시 → 페이지 상단에서 `getClaims()` 호출 후 redirect

---

## 14. 금지 사항

- **`middleware.ts` 생성 금지** — 인증은 페이지 레벨에서 처리
- **서버 클라이언트 전역 변수 저장 금지** — 항상 함수 내부에서 새 인스턴스 생성
- **상대 경로 import 금지** — 반드시 `@/` 경로 별칭 사용
- **`components/ui/` 컴포넌트 직접 수정 금지** — shadcn 재설치 시 덮어씌워짐
- **`lib/database.types.ts` 직접 수정 금지** — `npx supabase gen types`로만 재생성
- **Phase 1에서 실제 DB 연동 금지** — 더미 데이터로 UI 먼저 완성
- **`default export` 남용 금지** — 페이지 컴포넌트 외에는 모두 `named export`
- **코드 주석 과다 금지** — WHY가 명확한 경우에만 한 줄 주석 허용
- **`lib/mock/` 파일 영구화 금지** — Phase 2에서 실제 쿼리로 교체 후 제거 필수
