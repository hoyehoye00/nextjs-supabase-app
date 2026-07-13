import { Suspense } from "react";

import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ArrowLeft, Users } from "lucide-react";

import { CopyUnpaidButton } from "@/components/copy-unpaid-button";
import { EmptyState } from "@/components/empty-state";
import { ManageActionButton } from "@/components/manage-action-button";
import { ManagePageSkeleton } from "@/components/manage-page-skeleton";
import { PaymentStatusBadge } from "@/components/payment-status-badge";
import { PaymentSummaryCard } from "@/components/payment-summary-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";

export default function EventManagePage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <Suspense fallback={<ManagePageSkeleton />}>
      <EventManageContent params={params} />
    </Suspense>
  );
}

async function EventManageContent({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const supabase = await createClient();

  // 인증 확인
  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    redirect(`/auth/login?next=/events/${eventId}/manage`);
  }

  const userId = claimsData.claims.sub;

  // 이벤트 조회
  const { data: event } = await supabase
    .from("events")
    .select("id, title, organizer_id, fee_amount")
    .eq("id", eventId)
    .single();

  if (!event) notFound();

  // 주최자가 아니면 이벤트 상세로 리디렉션
  if (event.organizer_id !== userId) {
    redirect(`/events/${eventId}`);
  }

  // 참여자 목록 조회 (프로필 조인)
  const { data: participants } = await supabase
    .from("event_participants")
    .select("id, payment_status, profiles(full_name)")
    .eq("event_id", eventId)
    .eq("status", "joined");

  const safeParticipants = participants ?? [];

  const confirmedCount = safeParticipants.filter(
    (p) => p.payment_status === "confirmed",
  ).length;
  const totalConfirmedAmount = confirmedCount * event.fee_amount;

  const unpaidNames = safeParticipants
    .filter((p) => p.payment_status !== "confirmed")
    .map((p) => {
      const profile = Array.isArray(p.profiles) ? p.profiles[0] : p.profiles;
      return profile?.full_name ?? "알 수 없음";
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link
          href={`/events/${eventId}`}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          이벤트 상세
        </Link>
      </div>

      <div>
        <h1 className="text-xl font-bold">참여자 & 정산 관리</h1>
        <p className="mt-1 text-sm text-muted-foreground">{event.title}</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <PaymentSummaryCard
          label="총 참여자"
          value={`${safeParticipants.length}명`}
          icon="👥"
        />
        <PaymentSummaryCard
          label="입금 확인"
          value={`${confirmedCount}명`}
          icon="✅"
        />
        <PaymentSummaryCard
          label="총 확인 금액"
          value={`${totalConfirmedAmount.toLocaleString()}원`}
          icon="💰"
        />
      </div>

      <div className="flex justify-end">
        <CopyUnpaidButton names={unpaidNames} />
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>이름</TableHead>
            <TableHead>입금 상태</TableHead>
            <TableHead className="text-right">액션</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {safeParticipants.map((participant) => {
            const profile = Array.isArray(participant.profiles)
              ? participant.profiles[0]
              : participant.profiles;
            return (
              <TableRow key={participant.id}>
                <TableCell className="font-medium">
                  {profile?.full_name ?? "알 수 없음"}
                </TableCell>
                <TableCell>
                  <PaymentStatusBadge status={participant.payment_status} />
                </TableCell>
                <TableCell className="text-right">
                  <ManageActionButton
                    participantId={participant.id}
                    eventId={eventId}
                    paymentStatus={participant.payment_status}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>

      {safeParticipants.length === 0 && (
        <EmptyState icon={Users} message="참여자가 없습니다." />
      )}
    </div>
  );
}
