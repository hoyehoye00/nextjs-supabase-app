# Next.js 16.2.9 개발 지침

Next.js 16.2.9 + React 19 기준 핵심 규칙과 가이드라인입니다.

> 공식 문서: https://nextjs.org/docs/app/getting-started/project-structure

---

## 필수 규칙

### App Router 아키텍처

Pages Router는 사용하지 않습니다. 모든 라우팅은 `app/` 디렉터리 기반 App Router로 구성합니다.

```
app/
├── layout.tsx          # 루트 레이아웃
├── page.tsx            # 홈페이지
├── loading.tsx         # 전역 로딩 UI
├── error.tsx           # 전역 에러 UI
├── not-found.tsx       # 404 페이지
└── dashboard/
    ├── layout.tsx      # 대시보드 레이아웃
    ├── loading.tsx
    └── page.tsx
```

### Server Components 우선 설계

모든 컴포넌트는 기본적으로 Server Component입니다. `'use client'`는 상태, 이벤트 핸들러, 브라우저 API가 필요한 경우에만 사용합니다.

```typescript
// 서버 컴포넌트 (기본)
export default async function UserDashboard() {
  const user = await getUser()

  return (
    <div>
      <h1>{user.name}님의 대시보드</h1>
      <InteractiveChart data={user.analytics} />
    </div>
  )
}

// 클라이언트 컴포넌트 (상호작용이 필요한 경우만)
'use client'

import { useState } from 'react'

export function InteractiveChart({ data }: { data: Analytics[] }) {
  const [range, setRange] = useState('week')
  return <Chart data={data} range={range} />
}
```

### async request APIs 처리

Next.js 15부터 `params`, `searchParams`, `cookies()`, `headers()`가 모두 **Promise**로 변경되었습니다. 반드시 `await`로 처리해야 합니다.

```typescript
import { cookies, headers } from 'next/headers'

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { id } = await params
  const query = await searchParams
  const cookieStore = await cookies()
  const headersList = await headers()

  const user = await getUser(id)
  return <UserProfile user={user} />
}
```

```typescript
// 동적 라우트 API 핸들러
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const data = await getData(id);
  return Response.json(data);
}
```

---

## proxy.ts (미들웨어)

Next.js 16에서는 `middleware.ts` 대신 **`proxy.ts`** 를 사용합니다. Node.js Runtime이 기본값입니다.

```typescript
// proxy.ts (루트 위치)
import { NextRequest, NextResponse } from "next/server";

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

export function proxy(request: NextRequest) {
  const token = request.cookies.get("auth-token")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  return NextResponse.next();
}
```

> Next.js 15 이하에서는 `middleware.ts`를 사용했으나, Next.js 16부터 `proxy.ts`가 권장됩니다.

---

## Streaming과 Suspense

느린 데이터 패칭은 `<Suspense>`로 감싸 스트리밍 처리합니다.

```typescript
import { Suspense } from 'react'

export default function DashboardPage() {
  return (
    <div>
      <h1>대시보드</h1>

      {/* 빠른 컨텐츠는 즉시 렌더링 */}
      <QuickStats />

      {/* 느린 컨텐츠는 Suspense로 감싸기 */}
      <Suspense fallback={<SkeletonChart />}>
        <SlowChart />
      </Suspense>

      <Suspense fallback={<SkeletonTable />}>
        <DataTable />
      </Suspense>
    </div>
  )
}

async function SlowChart() {
  const data = await getComplexAnalytics()
  return <Chart data={data} />
}
```

`loading.tsx`는 해당 세그먼트 전체에 Suspense 경계를 자동으로 추가합니다.

---

## after() API

응답 반환 후 비블로킹 작업(로깅, 캐시 갱신, 알림 등)은 `after()`를 사용합니다.

```typescript
import { after } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const result = await processUserData(body);

  after(async () => {
    await sendAnalytics(result);
    await updateCache(result.id);
  });

  return Response.json({ success: true, id: result.id });
}
```

---

## unauthorized / forbidden API

인증/권한 오류는 전용 함수를 사용합니다.

```typescript
import { forbidden, unauthorized } from "next/server";

export async function GET(request: Request) {
  const session = await getSession(request);

  if (!session) {
    return unauthorized();
  }

  if (!session.user.isAdmin) {
    return forbidden();
  }

  return Response.json(await getAdminData());
}
```

---

## 캐싱 전략

```typescript
// 정적 데이터 (빌드 타임 캐시)
const data = await fetch('/api/courses', {
  cache: 'force-cache',
})

// 시간 기반 재검증
const data = await fetch('/api/activity', {
  next: { revalidate: 60, tags: ['activity'] },
})

// 실시간 데이터 (캐시 없음)
const data = await fetch('/api/live-stats', {
  cache: 'no-store',
})
```

```typescript
// 태그 기반 캐시 무효화
import { revalidateTag } from "next/cache";

export async function updateProduct(id: string, data: ProductData) {
  await updateDatabase(id, data);
  revalidateTag(`product-${id}`);
  revalidateTag("products");
}
```

---

## React 19 통합 패턴

### Server Actions + Form

```typescript
// 서버 액션 정의
export async function createUser(formData: FormData) {
  'use server'

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  await saveUser({ name, email })
  redirect('/users')
}

// 폼에서 action으로 사용
export default function UserForm() {
  return (
    <form action={createUser}>
      <input name="name" required />
      <input name="email" type="email" required />
      <SubmitButton />
    </form>
  )
}
```

### useFormStatus

```typescript
'use client'

import { useFormStatus } from 'react-dom'

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <button type="submit" disabled={pending}>
      {pending ? '제출 중...' : '제출'}
    </button>
  )
}
```

---

## 고급 라우팅 패턴

### 라우트 그룹

URL에 영향을 주지 않고 레이아웃/논리를 분리합니다.

```
app/
├── (auth)/
│   ├── layout.tsx      # 인증 전용 레이아웃
│   ├── login/page.tsx  → /login
│   └── register/page.tsx → /register
├── (main)/
│   ├── layout.tsx      # 메인 레이아웃 (네비게이션 포함)
│   └── dashboard/page.tsx → /dashboard
└── layout.tsx          # 루트 레이아웃
```

### 병렬 라우트

동일 레이아웃에서 여러 페이지를 동시에 렌더링합니다.

```
app/dashboard/
├── layout.tsx      ← children, analytics, notifications props 수신
├── page.tsx
├── @analytics/
│   └── page.tsx
└── @notifications/
    └── page.tsx
```

```typescript
export default function DashboardLayout({
  children,
  analytics,
  notifications,
}: {
  children: React.ReactNode
  analytics: React.ReactNode
  notifications: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-4 gap-4">
      <main className="col-span-3">{children}</main>
      <aside>
        <Suspense fallback={<AnalyticsSkeleton />}>{analytics}</Suspense>
        <Suspense fallback={<NotifSkeleton />}>{notifications}</Suspense>
      </aside>
    </div>
  )
}
```

### 인터셉트 라우트 (모달 패턴)

목록 페이지에서 상세를 모달로 열 때 사용합니다.

```
app/
├── gallery/
│   ├── page.tsx           → /gallery (갤러리 목록)
│   └── [id]/page.tsx      → /gallery/123 (전체 페이지)
└── @modal/
    └── (.)gallery/
        └── [id]/page.tsx  → /gallery/123 (목록 위 모달)
```

```typescript
// @modal/(.)gallery/[id]/page.tsx
import { Modal } from '@/components/modal'

export default async function PhotoModal({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const photo = await getPhoto(id)

  return (
    <Modal>
      <img src={photo.url} alt={photo.title} />
    </Modal>
  )
}
```

---

## 특수 파일 코드 패턴

### layout.tsx

```typescript
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
```

### loading.tsx

```typescript
import { Skeleton } from '@/components/ui/skeleton'

export default function Loading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-32 w-full" />
    </div>
  )
}
```

### error.tsx

반드시 `'use client'`로 설정해야 합니다.

```typescript
'use client'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div>
      <h2>문제가 발생했습니다</h2>
      <button onClick={reset}>다시 시도</button>
    </div>
  )
}
```

### global-error.tsx

루트 레이아웃 에러를 처리하므로 `<html>`, `<body>` 태그를 포함해야 합니다.

```typescript
'use client'

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html>
      <body>
        <h2>전역 에러가 발생했습니다</h2>
        <button onClick={reset}>다시 시도</button>
      </body>
    </html>
  )
}
```

### generateMetadata

```typescript
import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  return {
    title: `${product.name} | 쇼핑몰`,
    description: product.description,
    openGraph: {
      title: product.name,
      images: [product.thumbnail],
    },
  };
}
```

---

## 서버/클라이언트 컴포넌트 경계

| 기능                                   | 서버 컴포넌트 | 클라이언트 컴포넌트 |
| -------------------------------------- | :-----------: | :-----------------: |
| 데이터 패칭 (DB, API)                  |      ✅       |          —          |
| async/await                            |      ✅       |          —          |
| 브라우저 API (localStorage, navigator) |       —       |         ✅          |
| 이벤트 핸들러 (onClick, onChange)      |       —       |         ✅          |
| useState, useEffect, useRef            |       —       |         ✅          |
| 번들 크기 영향                         |     없음      |        있음         |

```typescript
// 서버에서 데이터 패칭 후 클라이언트 컴포넌트에 props로 전달
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const course = await getCourse(id)

  return (
    <div>
      <CourseHeader course={course} />     {/* 서버 컴포넌트 */}
      <VideoPlayer url={course.videoUrl} /> {/* 클라이언트 컴포넌트 */}
    </div>
  )
}
```

---

## 이미지 최적화

```typescript
import Image from 'next/image'

export function CourseCard({ course }: { course: Course }) {
  return (
    <div>
      <Image
        src={course.thumbnail}
        alt={course.title}
        width={400}
        height={225}
        priority={course.featured}
        placeholder="blur"
        blurDataURL="data:image/jpeg;base64,..."
      />
      <h3>{course.title}</h3>
    </div>
  )
}
```

---

## 안티패턴

```typescript
// 불필요한 'use client' 금지
'use client'
export default function Title({ text }: { text: string }) {
  return <h1>{text}</h1> // 상호작용 없음 → Server Component로 유지
}

// 클라이언트에서 서버 전용 함수 직접 호출 금지
'use client'
import { getUser } from '@/lib/database' // 서버 전용 함수
export function Profile() {
  const user = getUser() // 에러 발생
}

// Pages Router 패턴 금지
export async function getServerSideProps() { ... }
export async function getStaticProps() { ... }
```

---

## 체크리스트

개발 완료 후 실행:

```bash
npm run type:check   # TypeScript 타입 체크
npm run lint         # ESLint 검사
npm run format:check # Prettier 포맷 검사
npm run build        # 프로덕션 빌드 확인
```

코드 품질 확인:

- [ ] `params`, `searchParams`를 `await`로 처리했는가?
- [ ] `cookies()`, `headers()`를 `await`로 처리했는가?
- [ ] `'use client'`가 필요한 곳에만 사용되었는가?
- [ ] 데이터 패칭이 서버 컴포넌트에서 이루어지는가?
- [ ] 느린 컴포넌트에 `<Suspense>`가 적용되었는가?
- [ ] `error.tsx`에 `'use client'`가 있는가?
- [ ] `global-error.tsx`에 `<html>`, `<body>` 태그가 있는가?
- [ ] `generateMetadata`가 동적 페이지에 구현되었는가?
- [ ] 이미지에 `next/image`를 사용했는가?
- [ ] `@/` 경로 별칭을 사용했는가? (상대 경로 금지)
