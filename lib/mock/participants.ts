import { MOCK_PROFILES } from "@/lib/mock/profiles";
import type { MockParticipant } from "@/lib/mock/types";

export const MOCK_PARTICIPANTS: MockParticipant[] = [
  {
    id: "part-1",
    event_id: "event-1",
    user_id: "user-2",
    status: "joined",
    payment_status: "confirmed",
    payment_reported_at: "2024-06-21T10:00:00Z",
    payment_confirmed_at: "2024-06-21T12:00:00Z",
    created_at: "2024-06-21T09:00:00Z",
    profile: MOCK_PROFILES[1],
  },
  {
    id: "part-2",
    event_id: "event-1",
    user_id: "user-3",
    status: "joined",
    payment_status: "confirmed",
    payment_reported_at: "2024-06-22T10:00:00Z",
    payment_confirmed_at: "2024-06-22T14:00:00Z",
    created_at: "2024-06-22T09:00:00Z",
    profile: MOCK_PROFILES[2],
  },
  {
    id: "part-3",
    event_id: "event-1",
    user_id: "user-4",
    status: "joined",
    payment_status: "pending",
    payment_reported_at: "2024-06-23T10:00:00Z",
    payment_confirmed_at: null,
    created_at: "2024-06-23T09:00:00Z",
    profile: MOCK_PROFILES[3],
  },
  {
    id: "part-4",
    event_id: "event-1",
    user_id: "user-5",
    status: "joined",
    payment_status: "unpaid",
    payment_reported_at: null,
    payment_confirmed_at: null,
    created_at: "2024-06-24T09:00:00Z",
    profile: MOCK_PROFILES[4],
  },
];
