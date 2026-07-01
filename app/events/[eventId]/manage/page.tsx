import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ArrowLeft } from "lucide-react";

import { CopyUnpaidButton } from "@/components/copy-unpaid-button";
import { ManageActionButton } from "@/components/manage-action-button";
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
import { MOCK_EVENTS, MOCK_ME, MOCK_PARTICIPANTS } from "@/lib/mock";

export default async function EventManagePage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const event = MOCK_EVENTS.find((e) => e.id === eventId);
  if (!event) notFound();

  if (event.organizer_id !== MOCK_ME.id) {
    redirect(`/events/${eventId}`);
  }

  const participants = MOCK_PARTICIPANTS.filter(
    (p) => p.event_id === eventId && p.status === "joined",
  );

  const confirmedCount = participants.filter(
    (p) => p.payment_status === "confirmed",
  ).length;
  const totalConfirmedAmount = confirmedCount * event.fee_amount;

  const unpaidNames = participants
    .filter((p) => p.payment_status !== "confirmed")
    .map((p) => p.profile.full_name ?? "알 수 없음");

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
          value={`${participants.length}명`}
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
          {participants.map((participant) => (
            <TableRow key={participant.id}>
              <TableCell className="font-medium">
                {participant.profile.full_name ?? "알 수 없음"}
              </TableCell>
              <TableCell>
                <PaymentStatusBadge status={participant.payment_status} />
              </TableCell>
              <TableCell className="text-right">
                <ManageActionButton
                  participantId={participant.id}
                  paymentStatus={participant.payment_status}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {participants.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          참여자가 없습니다.
        </p>
      )}
    </div>
  );
}
