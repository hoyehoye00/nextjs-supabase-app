# 모임 이벤트 관리 웹 MVP — 개발 로드맵

## 프로젝트 개요

- **목적:** 소규모 친구 모임의 참여자 모집, 입금 현황 관리, 공지 전달을 하나의 웹에서 처리하여 주최자의 수작업 부담을 없앤다
- **기술 스택:** Next.js 15 (App Router) · React 19 · TypeScript 5 · Supabase (Auth + DB) · shadcn/ui · Tailwind CSS

### 기능 ID 맵

| ID   | 기능명                               | Phase |
| ---- | ------------------------------------ | ----- |
| F001 | 이벤트 생성                          | 2     |
| F002 | 이벤트 상세 조회                     | 1     |
| F003 | 이벤트 수정/취소                     | 3     |
| F004 | 참여 신청/취소                       | 2     |
| F005 | 참여자 목록 조회                     | 1     |
| F006 | 입금 완료 자기 신고                  | 2     |
| F007 | 입금 현황 확인 및 승인               | 2     |
| F008 | 미납자 목록 클립보드 복사            | 2     |
| F009 | 공지사항 CRUD                        | 2     |
| F010 | 소셜 로그인 (Google) + 이메일 로그인 | 1     |
| F011 | 내 모임 목록 조회                    | 1     |

### 상태 범례

- `[ ]` 미완료 · `[x]` 완료

---

## Phase 1: UI/UX 골격 + 더미 데이터 (1주) ✅

> **전략:** DB 연동 전에 더미 데이터로 전체 화면을 먼저 완성한다. UI를 보면서 보완할 부분을 파악한 뒤 DB를 설계·적용한다.

#### Task 001: 소셜 로그인 개선 (카카오 추가 + next 파라미터) ✅

> **(2026-07-13 갱신)** 카카오 로그인은 제거하고 이메일/비밀번호 로그인으로 대체했습니다. 아래 체크리스트는 당시 작업 이력 보존을 위해 취소선으로 남겨둡니다.

- **목표:** ~~카카오 OAuth 로그인 추가~~, 로그인 후 원래 URL 복귀 처리
- **작업 내용:**
  - ~~[ ] Supabase 대시보드에서 Kakao OAuth Provider 등록 _(Task 010 DB 작업 시 진행 예정)_~~ (2026-07-13 카카오 로그인 제거, 이메일 로그인으로 대체)
  - [x] `app/auth/login/page.tsx` 수정 — 이메일/비밀번호 폼 제거, Google 버튼만 노출
  - ~~[x] `components/login-form.tsx` — 카카오 버튼 추가~~ + `getSafeNext()` 오픈 리디렉션 방지 (2026-07-13 카카오 로그인 제거, 이메일 로그인으로 대체)
  - [x] `app/auth/callback/route.ts` — next 기본값 `/protected` → `/dashboard` 변경, 유효성 검사 추가
  - [x] 비로그인 접근 시 `/auth/login?next=...` 파라미터 유지 (dashboard/layout.tsx AuthGuard에서 처리)
- **완료 조건:** ~~Google/카카오 로그인 후~~ Google 로그인 또는 이메일/비밀번호 로그인 후 `next` 파라미터 페이지로 정상 복귀 (2026-07-13 카카오 제거, 이메일 로그인 지원으로 갱신)
- **관련 기능:** F010

---

#### Task 002: 공통 레이아웃 & 라우트 골격 스캐폴딩 ✅

- **목표:** 앱 라우트 구조 생성 및 공통 네비게이션 레이아웃 구현
- **작업 내용:**
  - [x] `app/dashboard/layout.tsx` 생성 (인증 검사 + 공통 헤더/네비게이션)
  - [x] `app/dashboard/page.tsx` 빈 페이지 생성
  - [x] `app/events/new/page.tsx` 빈 페이지 생성
  - [x] `app/events/[eventId]/page.tsx` 빈 페이지 생성
  - [x] `app/events/[eventId]/edit/page.tsx` 빈 페이지 생성
  - [x] `app/events/[eventId]/manage/page.tsx` 빈 페이지 생성
  - [x] `app/events/[eventId]/announcements/page.tsx` 빈 페이지 생성
  - [x] `app/protected/page.tsx` → `/dashboard` 리디렉션으로 교체
- **완료 조건:** 각 라우트 접근 시 빈 페이지 렌더링, `dashboard/` 라우트는 미인증 시 `/auth/login` 리디렉션
- **관련 기능:** 전체 라우팅 기반

---

#### Task 003: shadcn/ui 추가 컴포넌트 설치 ✅

- **목표:** MVP에 필요한 shadcn/ui 컴포넌트 일괄 설치
- **작업 내용:**
  - [x] `npx shadcn@latest add textarea select dialog sonner separator avatar skeleton table` 실행 (badge는 기존 설치됨)
  - [x] `npm install react-hook-form zod @hookform/resolvers` 설치
  - [x] `app/layout.tsx`에 `<Toaster />` 추가
  - [x] 설치된 컴포넌트 `components/ui/` 정상 배치 확인
  - [x] `npm run build` 빌드 통과 확인
- **완료 조건:** 모든 컴포넌트 `components/ui/` 하위에 존재, 타입 에러 없음
- **관련 기능:** 전체 UI 기반

---

#### Task 004: 더미 데이터 정의 ✅

- **목표:** UI 개발에 사용할 더미 데이터 및 목 유틸 정의
- **작업 내용:**
  - [x] `lib/mock/types.ts` — MockEvent, MockParticipant, MockAnnouncement, MockProfile 타입 정의
  - [x] `lib/mock/events.ts` — 이벤트 목 데이터 (5개, active/completed/cancelled 혼합)
  - [x] `lib/mock/participants.ts` — 참여자 목 데이터 (입금 상태 혼합: unpaid/pending/confirmed)
  - [x] `lib/mock/announcements.ts` — 공지사항 목 데이터 (3개, 1개 pinned)
  - [x] `lib/mock/profiles.ts` — 사용자 프로필 목 데이터 (5명)
  - [x] `lib/mock/index.ts` — 통합 export
- **완료 조건:** 각 목 데이터가 실제 DB 스키마와 동일한 타입 구조를 가짐
- **관련 기능:** F001~F011 UI 개발 기반

---

#### Task 005: 대시보드 — 내 모임 목록 (더미) ✅

- **목표:** 더미 데이터로 대시보드 UI 완성
- **작업 내용:**
  - [x] `app/dashboard/page.tsx` — 더미 이벤트 목록으로 UI 구현
  - [x] 이벤트 카드 컴포넌트 (`components/event-card.tsx`) — 이름, 날짜, 참여 인원/최대 인원, 상태 배지
  - [x] "내가 주최한 모임" / "내가 참여한 모임" 섹션 구분
  - [x] "새 모임 만들기" 버튼
  - [x] 빈 상태(Empty State) UI
  - [x] Skeleton 로딩 UI (`components/dashboard-skeleton.tsx`)
- **완료 조건:** 더미 데이터로 카드 목록 렌더링, 반응형 레이아웃 확인
- **관련 기능:** F011

---

#### Task 006: 이벤트 상세 페이지 (더미) ✅

- **목표:** 더미 데이터로 이벤트 상세 페이지 UI 완성
- **작업 내용:**
  - [x] `app/events/[eventId]/page.tsx` — 더미 이벤트 데이터로 UI 구현
  - [x] 이벤트 정보 표시 (이름, 날짜, 장소, 참가비, 입금 계좌, 설명)
  - [x] 현재 인원 / 최대 인원 + 정원 진행 바
  - [x] 초대 링크 복사 버튼 (`components/copy-invite-button.tsx`, 2초 피드백)
  - [x] "참여하기" / "참여 취소" 버튼 UI (`components/event-actions.tsx`, 하단 고정)
  - [x] "입금 완료 신고" 버튼 UI (참여 중 + unpaid 상태일 때만 노출)
  - [x] 최근 공지사항 프리뷰 (더미 2개)
  - [x] 주최자 전용 "모임 수정" / "참여자 & 정산 관리" 링크 UI
- **완료 조건:** 더미 데이터로 전체 레이아웃 렌더링, 초대 링크 복사 동작
- **관련 기능:** F002

---

#### Task 007: 참여자 목록 UI (더미) ✅

- **목표:** 더미 데이터로 참여자 목록 UI 완성
- **작업 내용:**
  - [x] 이벤트 상세 페이지 내 참여자 목록 섹션 구현
  - [x] Avatar + 이름 + 입금 상태 배지 (`components/participant-list.tsx`, `components/payment-status-badge.tsx`)
  - [x] 더미 참여자 데이터로 렌더링
- **완료 조건:** 입금 상태별 배지 색상 구분, 더미 데이터 렌더링 정상
- **관련 기능:** F005

---

#### Task 008: 이벤트 생성 폼 UI (더미) ✅

- **목표:** 이벤트 생성 폼 UI 완성 (제출 동작 없음)
- **작업 내용:**
  - [x] `app/events/new/page.tsx` — 폼 UI 구현 (이름, 날짜/시간, 장소, 최대 인원, 참가비, 계좌, 설명)
  - [x] React Hook Form + Zod 스키마 연결 (`lib/validations/event.ts`)
  - [x] 폼 유효성 검사 에러 표시
  - [x] "모임 만들기" 버튼 (제출 시 console.log, UI만)
- **완료 조건:** 폼 렌더링 및 유효성 검사 동작, 제출 시 에러 없이 처리
- **관련 기능:** F001

---

#### Task 009: 주최자 관리 + 공지사항 UI (더미) ✅

- **목표:** 주최자 관리 페이지 및 공지사항 페이지 UI를 더미 데이터로 완성
- **작업 내용:**
  - [x] `app/events/[eventId]/manage/page.tsx` — 더미 참여자 테이블 UI (이름, 입금 상태, 확인 버튼)
  - [x] 정산 요약 카드 UI (`components/payment-summary-card.tsx`) — 전체 인원, 확인 인원, 총 금액
  - [x] "미납자 목록 복사" 버튼 UI (`components/copy-unpaid-button.tsx`)
  - [x] `app/events/[eventId]/announcements/page.tsx` — 더미 공지 목록 UI (is_pinned 우선 정렬)
  - [x] 공지 작성 인라인 폼 UI (`components/announcement-form.tsx`, 주최자만 표시)
  - [x] 공지 카드 토글 펼침 + 수정/삭제 아이콘 (`components/announcement-card.tsx`)
- **완료 조건:** 더미 데이터로 관리 화면 전체 렌더링
- **관련 기능:** F007, F008, F009

---

#### Task 010: DB 마이그레이션 & RLS 정책 설정 ✅

- **목표:** UI/UX 확인 후 `events`, `event_participants`, `announcements` 테이블 생성 및 RLS 적용
- **작업 내용:**
  - [x] `events` 테이블 생성 (organizer_id, title, event_date, location_name, location_url, max_capacity, fee_amount, fee_account, description, status)
  - [x] `event_participants` 테이블 생성 (event_id, user_id, status, payment_status, payment_reported_at, payment_confirmed_at)
  - [x] `announcements` 테이블 생성 (event_id, author_id, title, content, is_pinned)
  - [x] 각 테이블 RLS 활성화 및 정책 설정 (SELECT/INSERT/UPDATE/DELETE)
  - [x] 인덱스 생성 (event_id, user_id, organizer_id 등)
  - [x] `npx supabase gen types typescript` 로 `lib/database.types.ts` 재생성
  - [x] `lib/mock/` 더미 데이터 타입을 실제 DB 타입으로 교체
- **완료 조건:** Supabase 대시보드에서 3개 테이블 확인, `lib/database.types.ts`에 신규 타입 반영, `npm run type:check` 통과
- **관련 기능:** F001~F009 전체 기반

---

## Phase 2: 실제 데이터 연동 + 정산 + 공지 (1주) ✅

> **전략:** Phase 1에서 완성한 UI에 실제 Supabase 데이터를 연결하고, 정산·공지 로직을 구현한다.

#### Task 011: 이벤트 생성 실제 연동 ✅

- **목표:** 이벤트 생성 폼에 Server Action + DB 연동
- **작업 내용:**
  - [x] `app/events/actions.ts` — `createEvent` Server Action 작성
  - [x] 폼 제출 → DB INSERT → `/events/[eventId]` 리디렉션
  - [x] 에러 시 sonner toast 표시
- **완료 조건:** 폼 제출 후 DB에 이벤트 생성, 상세 페이지로 이동
- **관련 기능:** F001

---

#### Task 012: 이벤트 상세 & 대시보드 실제 연동 ✅

- **목표:** 더미 데이터를 실제 Supabase 쿼리로 교체
- **작업 내용:**
  - [x] `app/events/[eventId]/page.tsx` — 실제 DB 쿼리로 이벤트 조회
  - [x] `app/dashboard/page.tsx` — 실제 DB 쿼리로 내 모임 목록 조회
  - [x] `lib/mock/` 주요 페이지 의존성 제거 (manage/announcements 페이지는 Task 015·016에서 처리)
- **완료 조건:** 실제 데이터 렌더링, 더미 의존성 제거
- **관련 기능:** F002, F011

---

#### Task 013: 참여 신청 / 취소 연동 ✅

- **목표:** 참여 신청 및 취소 Server Action 구현
- **작업 내용:**
  - [x] `joinEvent` Server Action — `event_participants` INSERT, 정원 초과 체크
  - [x] `cancelParticipation` Server Action — status = 'cancelled' 업데이트
  - [x] 비로그인 클릭 시 `/auth/login?next=/events/[id]` 리디렉션
  - [x] 참여자 목록 실제 DB 쿼리 연동 (Task 012에서 완료)
  - [x] `profiles` RLS 정책 추가 — 인증 사용자가 모든 프로필 조회 가능 (참여자 이름 표시 수정)
- **완료 조건:** 참여 신청/취소 후 DB 반영, 정원 초과 시 버튼 비활성화
- **관련 기능:** F004, F005

---

#### Task 014: 입금 완료 자기 신고 연동 ✅

- **목표:** 참여자 입금 신고 Server Action 구현
- **작업 내용:**
  - [x] `reportPayment` Server Action — `payment_status = 'pending'`, `payment_reported_at = now()`
  - [x] 이미 신고한 경우 버튼 비활성화
  - [x] 주최자 본인은 신고 버튼 미표시
- **완료 조건:** 신고 후 DB payment_status = 'pending' 확인
- **관련 기능:** F006

---

#### Task 015: 주최자 관리 — 입금 현황 확인 및 승인 연동 ✅

- **목표:** 주최자 관리 화면 실제 DB 연동
- **작업 내용:**
  - [x] `app/events/[eventId]/manage/page.tsx` — 주최자 검증 (비주최자는 이벤트 상세로 리디렉션)
  - [x] `confirmPayment` Server Action — `payment_status = 'confirmed'`, `payment_confirmed_at = now()`
  - [x] 정산 요약 카드 실제 집계 (전체 인원, 입금 확인 인원, 총 확인 금액)
  - [x] "미납자 목록 복사" — `navigator.clipboard.writeText("미납자: 홍길동, 김철수")` 구현
  - [x] 복사 성공 시 sonner toast 표시
- **완료 조건:** 입금 확인 후 DB 상태 변경, 요약 카드 정확 집계, 클립보드 복사 동작
- **관련 기능:** F007, F008

---

#### Task 016: 공지사항 CRUD 연동 ✅

- **목표:** 공지사항 실제 DB 연동 및 CRUD 구현
- **작업 내용:**
  - [x] `app/events/[eventId]/announcements/page.tsx` — 실제 DB 쿼리 (최신순, is_pinned 우선)
  - [x] `createAnnouncement` Server Action
  - [x] `updateAnnouncement` Server Action
  - [x] `deleteAnnouncement` Server Action (확인 Dialog 포함)
  - [x] 주최자 권한 검증 (server-side)
  - [x] `AnnouncementForm` — `eventId` prop 추가, 수정 모드 지원, DB 연동
  - [x] `AnnouncementCard` — `MockAnnouncement` → `AnnouncementRow` 타입 교체, 수정/삭제 실제 연동
- **완료 조건:** 공지 CRUD 후 목록 즉시 반영, 비주최자 Server Action 접근 차단
- **관련 기능:** F009

---

## Phase 3: 수정/취소 + UX 마감 + 배포 (1주)

#### Task 017: 이벤트 수정 페이지 ✅

- **목표:** 주최자가 이벤트 정보를 수정할 수 있는 페이지 구현
- **작업 내용:**
  - [x] `app/events/[eventId]/edit/page.tsx` — 기존 값 미리 채워진 폼
  - [x] `updateEvent` Server Action (주최자 검증 포함)
  - [x] 비주최자 접근 시 이벤트 상세로 리디렉션
  - [x] 저장 성공 후 이벤트 상세 페이지로 이동
- **완료 조건:** 수정 후 DB 업데이트 확인, 비주최자 접근 차단
- **관련 기능:** F003

---

#### Task 018: 이벤트 취소 처리 ✅

- **목표:** 주최자가 이벤트를 취소하면 status = 'cancelled'로 soft delete 처리
- **작업 내용:**
  - [x] 이벤트 수정 페이지에 "모임 취소" 버튼 추가
  - [x] 확인 Dialog 후 `cancelEvent` Server Action 실행
  - [x] `status = 'cancelled'` 업데이트
  - [x] 취소된 이벤트는 대시보드에서 "취소됨" 배지로 표시
  - [x] 취소 후 대시보드로 리디렉션
- **완료 조건:** 취소 후 DB status = 'cancelled', 대시보드 배지 표시
- **관련 기능:** F003

---

#### Task 019: 통합 테스트 + UX 마감 + 배포 점검

- **목표:** 전체 플로우 검증 및 UX 완성도 마감
- **작업 내용:**
  - [x] 주최자 플로우 E2E 검증 (생성 → 공유 → 참여 확인 → 정산 승인)
  - [x] 참여자 플로우 E2E 검증 (초대 링크 → 로그인 → 참여 → 입금 신고)
  - [x] 각 페이지 Empty State UI 점검 (`EmptyState` 컴포넌트가 dashboard/announcements/manage/이벤트 상세에 적용됨)
  - [x] Skeleton 로딩 상태 점검 (전 페이지에 전용 Skeleton 컴포넌트 적용됨)
  - [x] 모바일 반응형 레이아웃 점검
  - [x] 비주최자/비참여자 접근 제어 검증 (`edit`, `manage` 페이지에서 `organizer_id !== userId` 시 이벤트 상세로 리디렉션 확인)
  - [x] `npm run build` 타입 에러 없음 확인 (빌드 성공, TypeScript 통과)
  - [ ] Vercel 프리뷰 배포 확인
- **완료 조건:** 전체 플로우 오류 없음, 빌드 통과, 배포 URL 정상 동작
- **관련 기능:** F001~F011 전체

---

## 마일스톤

| Phase   | 기간    | 핵심 산출물                                        |
| ------- | ------- | -------------------------------------------------- |
| Phase 1 | 1주차   | 더미 데이터 기반 전체 UI/UX 완성 + DB 마이그레이션 |
| Phase 2 | 2~3주차 | 실제 데이터 연동 + 정산/공지 기능 완성             |
| Phase 3 | 4주차   | 이벤트 수정/취소 + UX 마감 + 배포                  |

---

## 비MVP 백로그

아래 기능은 MVP 이후 로드맵에서 검토합니다.

- **Supabase Realtime 참여자 목록 실시간 갱신** (MVP 이후 검토)
- 푸시/이메일 알림 (외부 서비스 연동 — Resend, FCM)
- 실제 송금 연동 (토스페이먼츠 등 PG사 계약 필요)
- 채팅/댓글 기능
- 반복 이벤트 (매주 N요일 등)
- 날짜 조율 투표 (Doodle 기능)
- 앨범/사진 공유 (Supabase Storage)
- 이벤트 공개 탐색 및 검색
- 프로필 상세 관리 (아바타 업로드)
- 모바일 앱 (React Native)
- 다국어 지원
