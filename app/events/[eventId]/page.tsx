import Link from "next/link";
import { notFound } from "next/navigation";

import { CalendarDays, MapPin, Users, Wallet } from "lucide-react";

import { CopyInviteButton } from "@/components/copy-invite-button";
import { EventActions } from "@/components/event-actions";
import { EventStatusBadge } from "@/components/event-status-badge";
import { ParticipantList } from "@/components/participant-list";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  MOCK_ANNOUNCEMENTS,
  MOCK_EVENTS,
  MOCK_ME,
  MOCK_PARTICIPANTS,
} from "@/lib/mock";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const event = MOCK_EVENTS.find((e) => e.id === eventId);
  if (!event) notFound();

  const participants = MOCK_PARTICIPANTS.filter(
    (p) => p.event_id === eventId && p.status === "joined",
  );

  const recentAnnouncements = MOCK_ANNOUNCEMENTS.filter(
    (a) => a.event_id === eventId,
  )
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 2);

  const isOrganizer = event.organizer_id === MOCK_ME.id;
  const myParticipation =
    MOCK_PARTICIPANTS.find(
      (p) =>
        p.event_id === eventId &&
        p.user_id === MOCK_ME.id &&
        p.status === "joined",
    ) ?? null;
  const myPaymentStatus = myParticipation?.payment_status ?? null;
  const isFull = participants.length >= event.max_capacity;

  const eventDate = new Date(event.event_date);
  const formattedDate = eventDate.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
  });
  const formattedTime = eventDate.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="pb-28">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <EventStatusBadge status={event.status} />
            <h1 className="text-2xl font-bold">{event.title}</h1>
          </div>
          <CopyInviteButton eventId={eventId} />
        </div>

        {isOrganizer && (
          <div className="flex gap-2">
            <Link
              href={`/events/${eventId}/edit`}
              className="text-sm text-primary underline-offset-4 hover:underline"
            >
              모임 수정
            </Link>
            <span className="text-muted-foreground">·</span>
            <Link
              href={`/events/${eventId}/manage`}
              className="text-sm text-primary underline-offset-4 hover:underline"
            >
              참여자 & 정산 관리
            </Link>
          </div>
        )}

        <Card>
          <CardContent className="space-y-3 p-4">
            <div className="flex items-center gap-2 text-sm">
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
              <span>
                {formattedDate} {formattedTime}
              </span>
            </div>
            {event.location_name && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                {event.location_url ? (
                  <a
                    href={event.location_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {event.location_name}
                  </a>
                ) : (
                  <span>{event.location_name}</span>
                )}
              </div>
            )}
            <div className="flex items-center gap-2 text-sm">
              <Wallet className="h-4 w-4 text-muted-foreground" />
              <span>
                참가비 {event.fee_amount.toLocaleString()}원
                {event.fee_account && ` · ${event.fee_account}`}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>
                {participants.length}/{event.max_capacity}명
              </span>
              {isFull && (
                <Badge variant="destructive" className="text-xs">
                  마감
                </Badge>
              )}
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-primary transition-all"
                style={{
                  width: `${Math.min(100, (participants.length / event.max_capacity) * 100)}%`,
                }}
              />
            </div>
          </CardContent>
        </Card>

        {event.description && (
          <Card>
            <CardContent className="p-4">
              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                {event.description}
              </p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              참여자 {participants.length}명
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {participants.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                아직 참여자가 없습니다.
              </p>
            ) : (
              <ParticipantList participants={participants} />
            )}
          </CardContent>
        </Card>

        {recentAnnouncements.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">📢 공지사항</CardTitle>
                <Link
                  href={`/events/${eventId}/announcements`}
                  className="text-sm text-primary underline-offset-4 hover:underline"
                >
                  전체 보기
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 p-4 pt-0">
              {recentAnnouncements.map((ann, idx) => (
                <div key={ann.id}>
                  {idx > 0 && <Separator className="my-3" />}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {ann.is_pinned && (
                        <Badge variant="secondary" className="text-xs">
                          고정
                        </Badge>
                      )}
                      <p className="text-sm font-medium">{ann.title}</p>
                    </div>
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                      {ann.content}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      <EventActions
        eventId={eventId}
        isFull={isFull}
        myParticipation={myParticipation}
        myPaymentStatus={myPaymentStatus}
        isOrganizer={isOrganizer}
      />
    </div>
  );
}
