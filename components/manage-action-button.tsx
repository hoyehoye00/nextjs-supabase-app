"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { PaymentStatus } from "@/lib/mock/types";

type ManageActionButtonProps = {
  participantId: string;
  paymentStatus: PaymentStatus;
};

export function ManageActionButton({ paymentStatus }: ManageActionButtonProps) {
  function handleConfirm() {
    toast.info("DB 연동 후 동작합니다.");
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
      <Button size="sm" onClick={handleConfirm}>
        입금 확인
      </Button>
    );
  }

  return <span className="text-sm text-muted-foreground">—</span>;
}
