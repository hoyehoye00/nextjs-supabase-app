"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { toast } from "sonner";

import {
  cancelParticipation,
  joinEvent,
  reportPayment,
} from "@/app/events/actions";
import { Button } from "@/components/ui/button";
import type { ParticipantWithProfile } from "@/lib/types";

type EventActionsProps = {
  eventId: string;
  isFull: boolean;
  myParticipation: ParticipantWithProfile | null;
  /** DB에서 오는 string 값 (unpaid | pending | confirmed) 또는 미참여 시 null */
  myPaymentStatus: string | null;
  isOrganizer: boolean;
};

export function EventActions({
  eventId,
  isFull,
  myParticipation,
  myPaymentStatus,
  isOrganizer,
}: EventActionsProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const isJoined =
    myParticipation !== null && myParticipation.status === "joined";

  async function handleJoin() {
    setIsPending(true);
    try {
      const result = await joinEvent(eventId);
      if (!result.success) {
        if (result.redirectTo) router.push(result.redirectTo);
        else toast.error(result.error);
        return;
      }
      toast.success("참여 신청이 완료되었습니다! 🎉");
    } finally {
      setIsPending(false);
    }
  }

  async function handleCancel() {
    setIsPending(true);
    try {
      const result = await cancelParticipation(eventId);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("참여를 취소했습니다.");
    } finally {
      setIsPending(false);
    }
  }

  async function handlePaymentReport() {
    setIsPending(true);
    try {
      const result = await reportPayment(eventId);
      if (!result.success) {
        if (result.redirectTo) router.push(result.redirectTo);
        else toast.error(result.error);
        return;
      }
      toast.success("입금 신고가 완료되었습니다! ✅");
    } finally {
      setIsPending(false);
    }
  }

  if (isOrganizer) return null;

  return (
    <div className="fixed right-0 bottom-0 left-0 border-t bg-background p-4">
      <div className="mx-auto flex max-w-2xl gap-2">
        {isJoined ? (
          <>
            {myPaymentStatus === "unpaid" && (
              <Button
                className="flex-1"
                variant="outline"
                disabled={isPending}
                onClick={handlePaymentReport}
              >
                💳 입금 완료 신고
              </Button>
            )}
            {myPaymentStatus === "pending" && (
              <Button className="flex-1" variant="outline" disabled>
                ⏳ 신고 완료 (확인 대기 중)
              </Button>
            )}
            <Button
              className="flex-1"
              variant="secondary"
              disabled={isPending}
              onClick={handleCancel}
            >
              참여 취소
            </Button>
          </>
        ) : (
          <Button
            className="flex-1"
            disabled={isFull || isPending}
            onClick={handleJoin}
          >
            {isFull ? "정원 마감" : "참여하기"}
          </Button>
        )}
      </div>
    </div>
  );
}
