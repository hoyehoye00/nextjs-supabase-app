"use client";

import { useTransition } from "react";

import { toast } from "sonner";

import { confirmPayment } from "@/app/events/actions";
import { Button } from "@/components/ui/button";

type ManageActionButtonProps = {
  participantId: string;
  eventId: string;
  /** DB에서 오는 string 값 (unpaid | pending | confirmed) */
  paymentStatus: string;
};

export function ManageActionButton({
  participantId,
  eventId,
  paymentStatus,
}: ManageActionButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    startTransition(async () => {
      const result = await confirmPayment(participantId, eventId);
      if (result.success) {
        toast.success("입금이 확인되었습니다.");
      } else {
        toast.error(result.error);
      }
    });
  }

  if (paymentStatus === "confirmed") {
    return (
      <Button size="sm" variant="ghost" disabled>
        확인 완료
      </Button>
    );
  }

  if (paymentStatus === "pending") {
    return (
      <Button size="sm" onClick={handleConfirm} disabled={isPending}>
        {isPending ? "처리 중..." : "입금 확인"}
      </Button>
    );
  }

  return <span className="text-sm text-muted-foreground">—</span>;
}
