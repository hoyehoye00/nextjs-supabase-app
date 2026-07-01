import Link from "next/link";
import { notFound } from "next/navigation";

import { ArrowLeft } from "lucide-react";

import { AnnouncementCard } from "@/components/announcement-card";
import { AnnouncementForm } from "@/components/announcement-form";
import { MOCK_ANNOUNCEMENTS, MOCK_EVENTS, MOCK_ME } from "@/lib/mock";

export default async function EventAnnouncementsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const event = MOCK_EVENTS.find((e) => e.id === eventId);
  if (!event) notFound();

  const isOrganizer = event.organizer_id === MOCK_ME.id;

  const announcements = MOCK_ANNOUNCEMENTS.filter(
    (a) => a.event_id === eventId,
  ).sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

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

      {isOrganizer && <AnnouncementForm />}

      {announcements.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-center">
          <p className="text-sm text-muted-foreground">
            등록된 공지가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              isOrganizer={isOrganizer}
            />
          ))}
        </div>
      )}
    </div>
  );
}
