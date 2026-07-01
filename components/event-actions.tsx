"use client";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { MockParticipant, PaymentStatus } from "@/lib/mock/types";

type EventActionsProps = {
  eventId: string;
  isFull: boolean;
  myParticipation: MockParticipant | null;
  myPaymentStatus: PaymentStatus | null;
  isOrganizer: boolean;
};

export function EventActions({
  isFull,
  myParticipation,
  myPaymentStatus,
  isOrganizer,
}: EventActionsProps) {
  const isJoined =
    myParticipation !== null && myParticipation.status === "joined";

  function handleJoin() {
    toast.info("DB 연동 후 동작합니다.");
  }

  function handleCancel() {
    toast.info("DB 연동 후 동작합니다.");
  }

  function handlePaymentReport() {
    toast.info("DB 연동 후 동작합니다.");
  }

  if (isOrganizer) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 border-t bg-background p-4">
      <div className="mx-auto flex max-w-2xl gap-2">
        {isJoined ? (
          <>
            {myPaymentStatus === "unpaid" && (
              <Button
                className="flex-1"
                variant="outline"
                onClick={handlePaymentReport}
              >
                💳 입금 완료 신고
              </Button>
            )}
            <Button
              className="flex-1"
              variant="secondary"
              onClick={handleCancel}
            >
              참여 취소
            </Button>
          </>
        ) : (
          <Button className="flex-1" disabled={isFull} onClick={handleJoin}>
            {isFull ? "정원 마감" : "참여하기"}
          </Button>
        )}
      </div>
    </div>
  );
}
