import { Suspense } from "react";

import Link from "next/link";
import { redirect } from "next/navigation";

import { ArrowLeft } from "lucide-react";

import { EventFormSkeleton } from "@/components/event-form-skeleton";
import { createClient } from "@/lib/supabase/server";

import { NewEventClient } from "./client";

export default function EventNewPage() {
  return (
    <Suspense fallback={<EventFormSkeleton />}>
      <EventNewContent />
    </Suspense>
  );
}

async function EventNewContent() {
  const supabase = await createClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub ?? null;

  if (!userId) {
    redirect("/auth/login?next=/events/new");
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          대시보드
        </Link>
      </div>
      <div>
        <h1 className="text-2xl font-bold">새 모임 만들기</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          모임 정보를 입력하면 초대 링크가 생성됩니다.
        </p>
      </div>
      <NewEventClient />
    </div>
  );
}
