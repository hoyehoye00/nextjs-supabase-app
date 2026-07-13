import type { Tables } from "@/lib/database.types";

export type EventRow = Tables<"events">;
export type ParticipantRow = Tables<"event_participants">;
export type AnnouncementRow = Tables<"announcements">;
export type ProfileRow = Tables<"profiles">;

export type EventStatus = "active" | "cancelled" | "completed";
export type ParticipantStatus = "joined" | "cancelled";
export type PaymentStatus = "unpaid" | "pending" | "confirmed";

/** 참여자 + 프로필 조인 결과 타입 */
export type ParticipantWithProfile = ParticipantRow & {
  profile: Pick<ProfileRow, "id" | "full_name" | "avatar_url"> | null;
};
