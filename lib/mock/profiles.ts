import type { MockProfile } from "@/lib/mock/types";

export const MOCK_ME: MockProfile = {
  id: "user-1",
  full_name: "김주최",
  avatar_url: null,
  email: "host@example.com",
  bio: null,
  website: null,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

export const MOCK_PROFILES: MockProfile[] = [
  MOCK_ME,
  {
    id: "user-2",
    full_name: "이참여",
    avatar_url: null,
    email: "user2@example.com",
    bio: null,
    website: null,
    created_at: "2024-01-02T00:00:00Z",
    updated_at: "2024-01-02T00:00:00Z",
  },
  {
    id: "user-3",
    full_name: "박모임",
    avatar_url: null,
    email: "user3@example.com",
    bio: null,
    website: null,
    created_at: "2024-01-03T00:00:00Z",
    updated_at: "2024-01-03T00:00:00Z",
  },
  {
    id: "user-4",
    full_name: "최입금",
    avatar_url: null,
    email: "user4@example.com",
    bio: null,
    website: null,
    created_at: "2024-01-04T00:00:00Z",
    updated_at: "2024-01-04T00:00:00Z",
  },
  {
    id: "user-5",
    full_name: "정대기",
    avatar_url: null,
    email: "user5@example.com",
    bio: null,
    website: null,
    created_at: "2024-01-05T00:00:00Z",
    updated_at: "2024-01-05T00:00:00Z",
  },
];
