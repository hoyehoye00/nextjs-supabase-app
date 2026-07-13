import { PaymentStatusBadge } from "@/components/payment-status-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { ParticipantWithProfile } from "@/lib/types";

function getInitials(name: string | null) {
  if (!name) return "?";
  return name.slice(0, 1);
}

export function ParticipantList({
  participants,
}: {
  participants: ParticipantWithProfile[];
}) {
  const joined = participants.filter((p) => p.status === "joined");

  return (
    <div className="space-y-2">
      {joined.map((participant) => (
        <div
          key={participant.id}
          className="flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {getInitials(participant.profile?.full_name ?? null)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm font-medium">
              {participant.profile?.full_name ?? "알 수 없음"}
            </span>
          </div>
          <PaymentStatusBadge status={participant.payment_status} />
        </div>
      ))}
    </div>
  );
}
