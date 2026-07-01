import { Suspense } from "react";

import Link from "next/link";
import { redirect } from "next/navigation";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

async function RedirectIfLoggedIn() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) {
    redirect("/dashboard");
  }
  return null;
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={null}>
        <RedirectIfLoggedIn />
      </Suspense>

      <header className="border-b border-border">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <span className="text-lg font-bold">🎉 모임</span>
          <Button asChild size="sm" variant="outline">
            <Link href="/auth/login">로그인</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mb-6 text-6xl">🎊</div>
        <h1 className="text-3xl font-bold tracking-tight">
          친구 모임을 더 쉽게
        </h1>
        <p className="mt-4 text-muted-foreground">
          참여자 모집 👥 · 입금 현황 관리 💰 · 공지 전달 📢
          <br />
          주최자의 수작업 부담을 없애드립니다.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
          <div className="rounded-lg border border-border p-4">
            <div className="mb-2 text-2xl">📋</div>
            <h3 className="font-semibold">모임 만들기</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              날짜, 장소, 참가비를 설정하고 초대 링크를 공유하세요
            </p>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="mb-2 text-2xl">✅</div>
            <h3 className="font-semibold">참여 신청</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              링크 하나로 참여 신청과 입금 완료 신고까지 한번에
            </p>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="mb-2 text-2xl">💸</div>
            <h3 className="font-semibold">정산 관리</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              입금 현황을 한눈에 확인하고 미납자 목록을 복사하세요
            </p>
          </div>
        </div>

        <div className="mt-10">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/auth/login">🚀 지금 시작하기</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
