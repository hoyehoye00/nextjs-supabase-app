import { Badge } from "@/components/ui/badge";
import type { PaymentStatus } from "@/lib/types";

const STATUS_MAP: Record<
  PaymentStatus,
  {
    label: string;
    variant: "default" | "secondary" | "destructive" | "outline";
  }
> = {
  unpaid: { label: "미신고", variant: "outline" },
  pending: { label: "대기 중", variant: "secondary" },
  confirmed: { label: "확인됨", variant: "default" },
};

/** DB에서 오는 string 값을 PaymentStatus로 안전하게 좁혀서 배지를 렌더링한다 */
export function PaymentStatusBadge({ status }: { status: string }) {
  const config = STATUS_MAP[status as PaymentStatus] ?? {
    label: status,
    variant: "outline" as const,
  };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
