# UI/UX 디자인 가이드

모임 이벤트 관리 앱의 UI/UX 설계 원칙 및 컴포넌트 명세입니다.  
**Mobile First** 기준으로 작성되었으며, 모든 레이아웃은 320px 너비에서 먼저 설계합니다.

---

## 디자인 원칙

| 원칙               | 설명                                                                   |
| ------------------ | ---------------------------------------------------------------------- |
| **Mobile First**   | 320px 기준 설계 → sm(640) → md(768) → lg(1024) 순서로 확장             |
| **Touch Friendly** | 터치 타겟 최소 44px × 44px, 핵심 액션 버튼은 `size="lg"` (h-12)        |
| **Thumb Zone**     | 주요 액션(참여하기, 입금 신고)은 화면 하단 고정 영역에 배치            |
| **Single Action**  | 각 화면에서 사용자가 해야 할 행동은 하나                               |
| **Status Clarity** | 모임/입금/참여 상태는 색상 + 텍스트를 함께 표시 (색상만으로 구분 금지) |

### 브레이크포인트

```
기본 (모바일):   320px~639px   → 단일 컬럼, 풀 너비 버튼
sm:             640px~767px   → 단일 컬럼 유지, 여백 확대
md:             768px~1023px  → 2컬럼 레이아웃 도입 가능
lg:             1024px~       → 최대 너비 제한 (max-w-2xl 기준)
```

---

## 상태 배지 색상 기준

shadcn/ui `Badge`의 `variant`를 아래 기준으로 통일합니다.

```
입금 상태
  unpaid    → variant="outline"      라벨: "미신고"
  pending   → variant="secondary"    라벨: "대기 중"
  confirmed → variant="default"      라벨: "확인됨"

모임 상태
  active    → variant="default"      라벨: "예정"
  completed → variant="secondary"    라벨: "완료"
  cancelled → variant="destructive"  라벨: "취소됨"

참여 상태
  joined    → variant="default"      라벨: "참여 중"
  cancelled → variant="outline"      라벨: "취소"
```

---

## 공통 레이아웃 패턴

### 페이지 컨테이너

```tsx
<div className="min-h-screen bg-background">
  <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
    <div className="mx-auto flex h-14 max-w-2xl items-center px-4">
      {/* 헤더 내용 */}
    </div>
  </header>

  <main className="mx-auto max-w-2xl space-y-4 px-4 py-6">
    {/* 페이지 콘텐츠 */}
  </main>

  {/* 모바일 하단 고정 액션 (필요한 페이지만) */}
  <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-background p-4 md:hidden">
    <Button className="w-full" size="lg">
      주요 액션
    </Button>
  </div>
</div>
```

### 헤더 — 기본 (로그인 후)

```tsx
<header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
  <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
    <Link href="/dashboard" className="font-bold">
      모임
    </Link>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Avatar className="h-7 w-7">
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem>로그아웃</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</header>
```

### 헤더 — 서브페이지 (뒤로가기 포함)

```tsx
<header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
  <div className="mx-auto flex h-14 max-w-2xl items-center gap-3 px-4">
    <Button variant="ghost" size="icon" asChild>
      <Link href={backHref}>
        <ChevronLeft className="h-5 w-5" />
      </Link>
    </Button>
    <h1 className="truncate text-base font-semibold">{title}</h1>
  </div>
</header>
```

---

## 페이지별 레이아웃 요약

### 로그인 페이지

- 세로 중앙 정렬, `max-w-sm` 카드 안에 소셜 버튼 2개
- Google: `variant="outline"` / 카카오: `bg-[#FEE500] text-[#3C1E1E]`
- 버튼 높이 `size="lg"`, 간격 `space-y-3`

### 대시보드 페이지

- "내가 주최한 모임" / "내가 참여한 모임" 섹션 분리
- 이벤트 카드: 날짜 블록(좌) + 이름·장소(중) + 상태배지·인원(우)
- 상단 우측에 "새 모임" 버튼 (`size="sm"`)

### 이벤트 생성/수정 폼

- 단일 컬럼, `Input` 높이 `h-11` (44px) 이상
- 참가비 + 최대인원: `grid grid-cols-2 gap-3`
- 제출 버튼: `w-full size="lg"`, 수정 페이지의 "모임 취소하기"는 `variant="destructive"`

### 이벤트 상세 페이지

- 하단 고정 영역(`pb-24`)에 참여하기 / 입금 신고 버튼 배치
- 정원 표시: 인라인 너비 % 스타일로 프로그레스 바 시각화
- 참여 중 + `unpaid` 상태일 때만 "입금 완료 신고" 버튼 노출

### 주최자 관리 페이지

- 정산 요약: `grid grid-cols-3` 숫자 카드 (전체 / 확인됨 / 확인 금액)
- 참여자 목록: 모바일 → 카드 리스트, `md:` → `<Table>`
- "미납자 목록 복사" 버튼은 미납자 있을 때만 표시

### 공지사항 페이지

- 주최자: 상단에 인라인 작성 폼 (제목 + 내용 + 고정 여부 체크박스)
- 공지 카드: 고정 공지는 `border-primary/50` 강조
- 수정/삭제는 카드 우측 아이콘 버튼 (`h-8 w-8`)

---

## 공통 UI 패턴

### 빈 상태 (Empty State)

```tsx
<div className="flex flex-col items-center justify-center py-16 text-center">
  <div className="mb-4 rounded-full bg-muted p-4">
    <CalendarX className="h-8 w-8 text-muted-foreground" />
  </div>
  <h3 className="font-semibold">모임이 없어요</h3>
  <p className="mt-1 text-sm text-muted-foreground">
    첫 번째 모임을 만들어보세요
  </p>
  <Button className="mt-4" size="sm" asChild>
    <Link href="/events/new">새 모임 만들기</Link>
  </Button>
</div>
```

### 로딩 버튼

```tsx
<Button disabled={isPending} className="w-full" size="lg">
  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
  {isPending ? "처리 중..." : "참여하기"}
</Button>
```

### 확인 Dialog (삭제/취소)

```tsx
<AlertDialog>
  <AlertDialogTrigger asChild>
    <Button variant="destructive" className="w-full" size="lg">
      모임 취소하기
    </Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogTitle>모임을 취소할까요?</AlertDialogTitle>
      <AlertDialogDescription>
        취소한 모임은 되돌릴 수 없습니다.
      </AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>아니요</AlertDialogCancel>
      <AlertDialogAction className="bg-destructive hover:bg-destructive/90">
        취소하기
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

### 클립보드 복사 피드백

```tsx
<Button variant="outline" onClick={handleCopy}>
  {copied ? (
    <>
      <Check className="mr-2 h-4 w-4 text-green-600" />
      복사됨
    </>
  ) : (
    <>
      <Copy className="mr-2 h-4 w-4" />
      링크 복사
    </>
  )}
</Button>
```

---

## 인터랙션 피드백 기준

| 상황                | 피드백                                              |
| ------------------- | --------------------------------------------------- |
| 버튼 클릭 중 (로딩) | `disabled` + `Loader2` 스피너 + "처리 중..." 텍스트 |
| 참여 신청 성공      | 버튼 즉시 "참여 취소"로 전환, 참여자 목록 갱신      |
| 입금 신고 성공      | 상태 배지 "미신고" → "대기 중" 전환                 |
| 클립보드 복사       | 2초간 체크 아이콘 + "복사됨" 텍스트 전환            |
| 에러 발생           | 버튼 아래 `text-destructive text-sm` 인라인 메시지  |

---

## 접근성 체크리스트

- [ ] 터치 타겟 최소 44×44px (`h-11` 이상)
- [ ] 아이콘 전용 버튼에 `<span className="sr-only">` 포함
- [ ] 색상만으로 상태를 구분하지 않음 (텍스트 + 색상 조합 필수)
- [ ] 비활성 버튼에 `disabled` 속성 + 시각적 표시
- [ ] 폼 필드에 연결된 `<Label>` 사용, 필수 필드에 `*` 표시
- [ ] 포커스 링 스타일 유지 (`focus-visible:ring-2`)
