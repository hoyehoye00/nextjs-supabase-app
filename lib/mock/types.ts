import type { Tables } from "@/lib/database.types";

// DB 테이블 Row 타입 별칭
export type EventRow = Tables<"events">;
export type ParticipantRow = Tables<"event_participants">;
export type AnnouncementRow = Tables<"announcements">;
export type ProfileRow = Tables<"profiles">;

// status/payment_status는 DB에서 string으로 정의되므로
// 애플리케이션 레벨에서 허용 값을 union 타입으로 좁힌다
export type EventStatus = "active" | "cancelled" | "completed";
export type ParticipantStatus = "joined" | "cancelled";
export type PaymentStatus = "unpaid" | "pending" | "confirmed";

// 더미 데이터용 타입 — DB Row 타입에서 파생
// MockProfile: DB profiles Row (bio, website, updated_at 필드 포함)
export type MockProfile = ProfileRow;

// MockEvent: DB events Row (updated_at 필드 포함)
export type MockEvent = EventRow;

// MockParticipant: DB event_participants Row + profile 조인 필드
// Phase 2에서 실제 DB 조인 쿼리로 교체 예정
export type MockParticipant = ParticipantRow & {
  profile: MockProfile;
};

// MockAnnouncement: DB announcements Row (updated_at 필드 포함)
export type MockAnnouncement = AnnouncementRow;
