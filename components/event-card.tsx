import Link from "next/link";

import { EventStatusBadge } from "@/components/event-status-badge";
import { Card, CardContent } from "@/components/ui/card";
import type { EventRow } from "@/lib/types";

function formatEventDate(isoString: string) {
  const date = new Date(isoString);
  return {
    month: date.toLocaleDateString("ko-KR", { month: "short" }),
    day: date.getDate(),
    weekday: date.toLocaleDateString("ko-KR", { weekday: "short" }),
    time: date.toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

type EventCardProps = {
  event: EventRow;
  participantCount?: number;
};

export function EventCard({ event, participantCount = 0 }: EventCardProps) {
  const { month, day, weekday, time } = formatEventDate(event.event_date);

  return (
    <Link href={`/events/${event.id}`} className="block">
      <Card className="transition-colors hover:bg-accent">
        <CardContent className="flex items-center gap-4 p-4">
          <div className="flex min-w-[56px] flex-col items-center rounded-lg bg-primary/10 px-3 py-2">
            <span className="text-xs font-medium text-primary">{month}</span>
            <span className="text-2xl leading-none font-bold text-primary">
              {day}
            </span>
            <span className="text-xs text-muted-foreground">{weekday}</span>
          </div>

          {event.thumbnail_url && (
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
              <img
                src={event.thumbnail_url}
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{event.title}</p>
            {event.location_name && (
              <p className="truncate text-sm text-muted-foreground">
                📍 {event.location_name}
              </p>
            )}
            <p className="text-sm text-muted-foreground">{time}</p>
          </div>

          <div className="flex flex-col items-end gap-1">
            <EventStatusBadge status={event.status} />
            <span className="text-xs text-muted-foreground">
              {participantCount}/{event.max_capacity}명
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
