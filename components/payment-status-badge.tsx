import { Badge } from "@/components/ui/badge";
import type { PaymentStatus } from "@/lib/mock/types";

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

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const { label, variant } = STATUS_MAP[status];
  return <Badge variant={variant}>{label}</Badge>;
}
