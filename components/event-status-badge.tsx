import { Badge } from "@/components/ui/badge";
import type { EventStatus } from "@/lib/mock/types";

const STATUS_MAP: Record<
  EventStatus,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  active: { label: "예정", variant: "default" },
  completed: { label: "완료", variant: "secondary" },
  cancelled: { label: "취소됨", variant: "destructive" },
};

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const { label, variant } = STATUS_MAP[status];
  return <Badge variant={variant}>{label}</Badge>;
}
