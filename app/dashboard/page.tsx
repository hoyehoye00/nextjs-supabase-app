import { Suspense } from "react";

import Link from "next/link";
import { redirect } from "next/navigation";

import { CalendarX } from "lucide-react";

import { DashboardSkeleton } from "@/components/dashboard-skeleton";
import { EmptyState } from "@/components/empty-state";
import { EventCard } from "@/components/event-card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { EventRow } from "@/lib/types";

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const supabase = await createClient();

  const { data: claimsData, error } = await supabase.auth.getClaims();
  if (error || !claimsData?.claims) {
    redirect("/auth/login");
  }
  const userId = claimsData.claims.sub;

  const [{ data: hostedEvents }, { data: joinedParticipants }] =
    await Promise.all([
      supabase
        .from("events")
        .select("*")
        .eq("organizer_id", userId)
        .order("event_date", { ascending: false }),
      supabase
        .from("event_participants")
        .select("event_id, events!inner(*)")
        .eq("user_id", userId)
        .eq("status", "joined")
        .neq("events.organizer_id", userId),
    ]);

  // 조인된 이벤트 목록 추출 (중복 제거)
  const joinedEventMap = new Map<string, EventRow>();
  for (const row of joinedParticipants ?? []) {
    const ev = row.events as unknown as EventRow;
    if (!joinedEventMap.has(ev.id)) {
      joinedEventMap.set(ev.id, ev);
    }
  }
  const joinedEvents = Array.from(joinedEventMap.values()).sort(
    (a, b) =>
      new Date(b.event_date).getTime() - new Date(a.event_date).getTime(),
  );

  // 참여자 수 집계: 대상 이벤트 ID 전체를 한 번에 조회
  const allEventIds = [
    ...(hostedEvents ?? []).map((e) => e.id),
    ...joinedEvents.map((e) => e.id),
  ];

  const participantCountMap = new Map<string, number>();
  if (allEventIds.length > 0) {
    const { data: counts } = await supabase
      .from("event_participants")
      .select("event_id")
      .in("event_id", allEventIds)
      .eq("status", "joined");

    for (const row of counts ?? []) {
      participantCountMap.set(
        row.event_id,
        (participantCountMap.get(row.event_id) ?? 0) + 1,
      );
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">내 모임</h1>
        <Button size="sm" asChild>
          <Link href="/events/new">+ 새 모임 만들기</Link>
        </Button>
      </div>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          내가 주최한 모임
        </h2>
        {(hostedEvents ?? []).length === 0 ? (
          <EmptyState icon={CalendarX} message="주최한 모임이 없습니다." />
        ) : (
          <div className="space-y-3">
            {(hostedEvents ?? []).map((event) => (
              <EventCard
                key={event.id}
                event={event}
                participantCount={participantCountMap.get(event.id) ?? 0}
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          내가 참여한 모임
        </h2>
        {joinedEvents.length === 0 ? (
          <EmptyState icon={CalendarX} message="참여한 모임이 없습니다." />
        ) : (
          <div className="space-y-3">
            {joinedEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                participantCount={participantCountMap.get(event.id) ?? 0}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
