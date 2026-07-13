import { Suspense } from "react";

import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { ArrowLeft } from "lucide-react";

import { EventFormSkeleton } from "@/components/event-form-skeleton";
import { createClient } from "@/lib/supabase/server";

import { EditEventClient } from "./client";

export default function EventEditPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <Suspense fallback={<EventFormSkeleton />}>
      <EventEditContent params={params} />
    </Suspense>
  );
}

async function EventEditContent({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const supabase = await createClient();

  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub ?? null;

  if (!userId) {
    redirect(`/auth/login?next=/events/${eventId}/edit`);
  }

  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .single();

  if (!event) notFound();

  if (event.organizer_id !== userId) {
    redirect(`/events/${eventId}`);
  }

  // DB timestamp → 폼 필드(날짜 문자열 + 시간 문자열) 분리
  const d = new Date(event.event_date);
  const event_date = d.toISOString().slice(0, 10);
  const event_time = d.toISOString().slice(11, 16);

  const defaultValues = {
    title: event.title,
    event_date,
    event_time,
    location_name: event.location_name ?? "",
    location_url: event.location_url ?? "",
    max_capacity: event.max_capacity,
    fee_amount: event.fee_amount,
    fee_account: event.fee_account ?? "",
    description: event.description ?? "",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Link
          href={`/events/${eventId}`}
          className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          모임으로 돌아가기
        </Link>
      </div>
      <div>
        <h1 className="text-2xl font-bold">모임 수정</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          모임 정보를 수정하세요.
        </p>
      </div>
      <EditEventClient
        eventId={eventId}
        defaultValues={defaultValues}
        defaultThumbnailUrl={event.thumbnail_url}
      />
    </div>
  );
}
