import Link from "next/link";

import { CalendarX } from "lucide-react";

import { EventCard } from "@/components/event-card";
import { Button } from "@/components/ui/button";
import { MOCK_EVENTS, MOCK_ME, MOCK_PARTICIPANTS } from "@/lib/mock";

export default function DashboardPage() {
  const hostedEvents = MOCK_EVENTS.filter((e) => e.organizer_id === MOCK_ME.id);
  const joinedEvents = MOCK_EVENTS.filter(
    (e) =>
      e.organizer_id !== MOCK_ME.id &&
      MOCK_PARTICIPANTS.some(
        (p) =>
          p.event_id === e.id &&
          p.user_id === MOCK_ME.id &&
          p.status === "joined",
      ),
  );

  function getParticipantCount(eventId: string) {
    return MOCK_PARTICIPANTS.filter(
      (p) => p.event_id === eventId && p.status === "joined",
    ).length;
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
        {hostedEvents.length === 0 ? (
          <EmptyState message="주최한 모임이 없습니다." />
        ) : (
          hostedEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              participantCount={getParticipantCount(event.id)}
            />
          ))
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground">
          내가 참여한 모임
        </h2>
        {joinedEvents.length === 0 ? (
          <EmptyState message="참여한 모임이 없습니다." />
        ) : (
          joinedEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              participantCount={getParticipantCount(event.id)}
            />
          ))
        )}
      </section>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed py-10 text-center">
      <CalendarX className="h-8 w-8 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{message}</p>
    </div>
  );
}
