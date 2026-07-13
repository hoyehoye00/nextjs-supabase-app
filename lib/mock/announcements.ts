import type { MockAnnouncement } from "@/lib/mock/types";

export const MOCK_ANNOUNCEMENTS: MockAnnouncement[] = [
  {
    id: "ann-1",
    event_id: "event-1",
    author_id: "user-1",
    title: "📌 장소 변경 안내",
    content:
      "기존 '홍대 맥주집A'에서 '홍대 맥주집B'로 장소가 변경되었습니다. 지도 앱에서 '홍대 맥주집B'로 검색해주세요. 불편드려 죄송합니다!",
    is_pinned: true,
    created_at: "2024-06-25T09:00:00Z",
    updated_at: "2024-06-25T09:00:00Z",
  },
  {
    id: "ann-2",
    event_id: "event-1",
    author_id: "user-1",
    title: "참가비 입금 계좌 안내",
    content:
      "카카오뱅크 3333-01-1234567 김주최로 입금 후 앱에서 입금 완료 신고 버튼을 눌러주세요. 확인 후 승인하겠습니다.",
    is_pinned: false,
    created_at: "2024-06-22T14:00:00Z",
    updated_at: "2024-06-22T14:00:00Z",
  },
  {
    id: "ann-3",
    event_id: "event-1",
    author_id: "user-1",
    title: "준비물 안내",
    content:
      "특별한 준비물은 없습니다. 편한 복장으로 오시면 됩니다. 모임 장소 주차는 어려우니 대중교통 이용을 권장합니다.",
    is_pinned: false,
    created_at: "2024-06-21T11:00:00Z",
    updated_at: "2024-06-21T11:00:00Z",
  },
];
