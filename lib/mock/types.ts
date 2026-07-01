export type EventStatus = "active" | "cancelled" | "completed";
export type ParticipantStatus = "joined" | "cancelled";
export type PaymentStatus = "unpaid" | "pending" | "confirmed";

export type MockProfile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  email: string | null;
  created_at: string;
};

export type MockEvent = {
  id: string;
  organizer_id: string;
  title: string;
  event_date: string;
  location_name: string | null;
  location_url: string | null;
  max_capacity: number;
  fee_amount: number;
  fee_account: string | null;
  description: string | null;
  status: EventStatus;
  created_at: string;
};

export type MockParticipant = {
  id: string;
  event_id: string;
  user_id: string;
  status: ParticipantStatus;
  payment_status: PaymentStatus;
  payment_reported_at: string | null;
  payment_confirmed_at: string | null;
  profile: MockProfile;
};

export type MockAnnouncement = {
  id: string;
  event_id: string;
  author_id: string;
  title: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
};
