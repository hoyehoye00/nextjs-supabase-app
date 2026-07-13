import { Badge } from "@/components/ui/badge";
import type { EventStatus } from "@/lib/types";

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

/** DB에서 오는 string 값을 EventStatus로 안전하게 좁혀서 배지를 렌더링한다 */
export function EventStatusBadge({ status }: { status: string }) {
  const config = STATUS_MAP[status as EventStatus] ?? {
    label: status,
    variant: "outline" as const,
  };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
