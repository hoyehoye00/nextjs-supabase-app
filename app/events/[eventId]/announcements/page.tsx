import { Suspense } from "react";

import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowLeft, Megaphone } from "lucide-react";

import { AnnouncementCard } from "@/components/announcement-card";
import { AnnouncementForm } from "@/components/announcement-form";
import { AnnouncementsPageSkeleton } from "@/components/announcements-page-skeleton";
import { EmptyState } from "@/components/empty-state";
import { createClient } from "@/lib/supabase/server";

export default function EventAnnouncementsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <Suspense fallback={<AnnouncementsPageSkeleton />}>
      <EventAnnouncementsContent params={params} />
    </Suspense>
  );
}

async function EventAnnouncementsContent({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const supabase = await createClient();

  // 비로그인도 열람 허용 — 실패해도 redirect 하지 않음
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub ?? null;

  // 이벤트 기본 정보 조회
  const { data: event } = await supabase
    .from("events")
    .select("id, title, organizer_id")
    .eq("id", eventId)
    .single();

  if (!event) notFound();

  const isOrganizer = userId !== null && event.organizer_id === userId;

  // 공지 목록 조회 (고정 우선, 최신순)
  const { data: announcements } = await supabase
    .from("announcements")
    .select("*")
    .eq("event_id", eventId)
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link
          href={`/events/${eventId}`}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          이벤트 상세
        </Link>
      </div>

      <div>
        <h1 className="text-xl font-bold">📢 공지사항</h1>
        <p className="mt-1 text-sm text-muted-foreground">{event.title}</p>
      </div>

      {isOrganizer && <AnnouncementForm eventId={eventId} />}

      {!announcements || announcements.length === 0 ? (
        <EmptyState icon={Megaphone} message="등록된 공지가 없습니다." />
      ) : (
        <div className="space-y-3">
          {announcements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              isOrganizer={isOrganizer}
              eventId={eventId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
