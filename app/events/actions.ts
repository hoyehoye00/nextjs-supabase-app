"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { TablesInsert } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";
import type { EventFormValues } from "@/lib/validations/event";

type ActionResult =
  { success: true } | { success: false; error: string; redirectTo?: string };

type EventInput = Omit<EventFormValues, "thumbnail_file"> & {
  thumbnail_url?: string | null;
};

export async function createEvent(
  values: EventInput,
): Promise<{ success: false; error: string }> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return { success: false, error: "로그인이 필요합니다." };
  }

  const userId = claimsData.claims.sub;
  const eventDatetime = `${values.event_date}T${values.event_time}:00`;

  const payload: TablesInsert<"events"> = {
    title: values.title,
    event_date: eventDatetime,
    organizer_id: userId,
    location_name: values.location_name || null,
    location_url: values.location_url || null,
    max_capacity: values.max_capacity,
    fee_amount: values.fee_amount,
    fee_account: values.fee_account || null,
    description: values.description || null,
    thumbnail_url: values.thumbnail_url ?? null,
  };

  const { data, error } = await supabase
    .from("events")
    .insert(payload)
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: "모임 생성에 실패했습니다." };
  }

  redirect(`/events/${data.id}`);
}

export async function joinEvent(eventId: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return {
      success: false,
      error: "로그인이 필요합니다.",
      redirectTo: `/auth/login?next=/events/${eventId}`,
    };
  }

  const userId = claimsData.claims.sub;

  // 정원 초과 체크 (race condition 방지용 서버 사이드 이중 체크)
  const { data: event } = await supabase
    .from("events")
    .select("max_capacity")
    .eq("id", eventId)
    .single();

  if (!event) {
    return { success: false, error: "모임을 찾을 수 없습니다." };
  }

  const { count: joinedCount } = await supabase
    .from("event_participants")
    .select("*", { count: "exact", head: true })
    .eq("event_id", eventId)
    .eq("status", "joined");

  if ((joinedCount ?? 0) >= event.max_capacity) {
    return { success: false, error: "정원이 초과되었습니다." };
  }

  // 기존 참여 기록 확인 (cancelled 포함)
  const { data: existing } = await supabase
    .from("event_participants")
    .select("id, status")
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .maybeSingle();

  if (existing?.status === "joined") {
    return { success: false, error: "이미 참여 중입니다." };
  }

  if (existing) {
    // 취소 후 재참여: status를 'joined'으로 복구
    const { error } = await supabase
      .from("event_participants")
      .update({ status: "joined", payment_status: "unpaid" })
      .eq("id", existing.id);

    if (error) return { success: false, error: "참여 신청에 실패했습니다." };
  } else {
    const payload: TablesInsert<"event_participants"> = {
      event_id: eventId,
      user_id: userId,
      status: "joined",
      payment_status: "unpaid",
    };

    const { error } = await supabase.from("event_participants").insert(payload);

    if (error) return { success: false, error: "참여 신청에 실패했습니다." };
  }

  revalidatePath(`/events/${eventId}`);
  return { success: true };
}

export async function cancelParticipation(
  eventId: string,
): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return {
      success: false,
      error: "로그인이 필요합니다.",
      redirectTo: `/auth/login?next=/events/${eventId}`,
    };
  }

  const userId = claimsData.claims.sub;

  const { error } = await supabase
    .from("event_participants")
    .update({ status: "cancelled" })
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .eq("status", "joined");

  if (error) return { success: false, error: "참여 취소에 실패했습니다." };

  revalidatePath(`/events/${eventId}`);
  return { success: true };
}

export async function confirmPayment(
  participantId: string,
  eventId: string,
): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return { success: false, error: "로그인이 필요합니다." };
  }

  const userId = claimsData.claims.sub;

  // 주최자 검증
  const { data: event } = await supabase
    .from("events")
    .select("organizer_id")
    .eq("id", eventId)
    .single();

  if (!event) {
    return { success: false, error: "모임을 찾을 수 없습니다." };
  }

  if (event.organizer_id !== userId) {
    return { success: false, error: "주최자만 입금을 확인할 수 있습니다." };
  }

  const { error } = await supabase
    .from("event_participants")
    .update({
      payment_status: "confirmed",
      payment_confirmed_at: new Date().toISOString(),
    })
    .eq("id", participantId)
    .eq("payment_status", "pending");

  if (error) {
    return { success: false, error: "입금 확인에 실패했습니다." };
  }

  revalidatePath(`/events/${eventId}/manage`);
  revalidatePath(`/events/${eventId}`);
  return { success: true };
}

/**
 * 공지사항을 생성하는 Server Action (주최자 전용)
 */
export async function createAnnouncement(
  eventId: string,
  payload: { title: string; content: string; isPinned: boolean },
): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return { success: false, error: "로그인이 필요합니다." };
  }

  const userId = claimsData.claims.sub;

  // 주최자 검증
  const { data: event } = await supabase
    .from("events")
    .select("organizer_id")
    .eq("id", eventId)
    .single();

  if (!event) {
    return { success: false, error: "모임을 찾을 수 없습니다." };
  }

  if (event.organizer_id !== userId) {
    return { success: false, error: "주최자만 공지를 작성할 수 있습니다." };
  }

  const { error } = await supabase.from("announcements").insert({
    event_id: eventId,
    author_id: userId,
    title: payload.title,
    content: payload.content,
    is_pinned: payload.isPinned,
  });

  if (error) {
    return { success: false, error: "공지 작성에 실패했습니다." };
  }

  revalidatePath(`/events/${eventId}/announcements`);
  revalidatePath(`/events/${eventId}`);
  return { success: true };
}

/**
 * 공지사항을 수정하는 Server Action (주최자 전용)
 */
export async function updateAnnouncement(
  announcementId: string,
  eventId: string,
  payload: { title: string; content: string; isPinned: boolean },
): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return { success: false, error: "로그인이 필요합니다." };
  }

  const userId = claimsData.claims.sub;

  // 주최자 검증
  const { data: event } = await supabase
    .from("events")
    .select("organizer_id")
    .eq("id", eventId)
    .single();

  if (!event) {
    return { success: false, error: "모임을 찾을 수 없습니다." };
  }

  if (event.organizer_id !== userId) {
    return { success: false, error: "주최자만 공지를 수정할 수 있습니다." };
  }

  const { error } = await supabase
    .from("announcements")
    .update({
      title: payload.title,
      content: payload.content,
      is_pinned: payload.isPinned,
    })
    .eq("id", announcementId);

  if (error) {
    return { success: false, error: "공지 수정에 실패했습니다." };
  }

  revalidatePath(`/events/${eventId}/announcements`);
  revalidatePath(`/events/${eventId}`);
  return { success: true };
}

/**
 * 공지사항을 삭제하는 Server Action (주최자 전용)
 */
export async function deleteAnnouncement(
  announcementId: string,
  eventId: string,
): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return { success: false, error: "로그인이 필요합니다." };
  }

  const userId = claimsData.claims.sub;

  // 주최자 검증
  const { data: event } = await supabase
    .from("events")
    .select("organizer_id")
    .eq("id", eventId)
    .single();

  if (!event) {
    return { success: false, error: "모임을 찾을 수 없습니다." };
  }

  if (event.organizer_id !== userId) {
    return { success: false, error: "주최자만 공지를 삭제할 수 있습니다." };
  }

  const { error } = await supabase
    .from("announcements")
    .delete()
    .eq("id", announcementId);

  if (error) {
    return { success: false, error: "공지 삭제에 실패했습니다." };
  }

  revalidatePath(`/events/${eventId}/announcements`);
  revalidatePath(`/events/${eventId}`);
  return { success: true };
}

export async function updateEvent(
  eventId: string,
  values: EventInput,
): Promise<{ success: false; error: string }> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return { success: false, error: "로그인이 필요합니다." };
  }

  const userId = claimsData.claims.sub;

  const { data: event } = await supabase
    .from("events")
    .select("organizer_id")
    .eq("id", eventId)
    .single();

  if (!event) {
    return { success: false, error: "모임을 찾을 수 없습니다." };
  }

  if (event.organizer_id !== userId) {
    return { success: false, error: "주최자만 모임을 수정할 수 있습니다." };
  }

  const eventDatetime = `${values.event_date}T${values.event_time}:00`;

  const { error } = await supabase
    .from("events")
    .update({
      title: values.title,
      event_date: eventDatetime,
      location_name: values.location_name || null,
      location_url: values.location_url || null,
      max_capacity: values.max_capacity,
      fee_amount: values.fee_amount,
      fee_account: values.fee_account || null,
      description: values.description || null,
      thumbnail_url: values.thumbnail_url ?? null,
    })
    .eq("id", eventId);

  if (error) {
    return { success: false, error: "모임 수정에 실패했습니다." };
  }

  redirect(`/events/${eventId}`);
}

export async function cancelEvent(
  eventId: string,
): Promise<{ success: false; error: string }> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return { success: false, error: "로그인이 필요합니다." };
  }

  const userId = claimsData.claims.sub;

  const { data: event } = await supabase
    .from("events")
    .select("organizer_id")
    .eq("id", eventId)
    .single();

  if (!event) {
    return { success: false, error: "모임을 찾을 수 없습니다." };
  }

  if (event.organizer_id !== userId) {
    return { success: false, error: "주최자만 모임을 취소할 수 있습니다." };
  }

  const { error } = await supabase
    .from("events")
    .update({ status: "cancelled" })
    .eq("id", eventId);

  if (error) {
    return { success: false, error: "모임 취소에 실패했습니다." };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/events/${eventId}`);
  redirect("/dashboard");
}

export async function reportPayment(eventId: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return {
      success: false,
      error: "로그인이 필요합니다.",
      redirectTo: `/auth/login?next=/events/${eventId}`,
    };
  }

  const userId = claimsData.claims.sub;

  const { data, error } = await supabase
    .from("event_participants")
    .update({
      payment_status: "pending",
      payment_reported_at: new Date().toISOString(),
    })
    .eq("event_id", eventId)
    .eq("user_id", userId)
    .eq("status", "joined")
    .eq("payment_status", "unpaid")
    .select("id");

  if (error) return { success: false, error: "입금 신고에 실패했습니다." };

  if (!data || data.length === 0) {
    return {
      success: false,
      error: "이미 신고되었거나 참여 중인 모임이 없습니다.",
    };
  }

  revalidatePath(`/events/${eventId}`);
  return { success: true };
}
