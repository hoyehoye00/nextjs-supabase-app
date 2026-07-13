"use client";

import { useState } from "react";

import { toast } from "sonner";

import { createAnnouncement, updateAnnouncement } from "@/app/events/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AnnouncementRow } from "@/lib/types";

interface Props {
  eventId: string;
  /** 없으면 작성 모드, 있으면 수정 모드 */
  announcement?: AnnouncementRow;
  /** 수정 완료 후 부모 컴포넌트에 알림 */
  onSuccess?: () => void;
}

export function AnnouncementForm({ eventId, announcement, onSuccess }: Props) {
  const isEditMode = Boolean(announcement);

  const [title, setTitle] = useState(announcement?.title ?? "");
  const [content, setContent] = useState(announcement?.content ?? "");
  const [isPinned, setIsPinned] = useState(announcement?.is_pinned ?? false);
  // 수정 모드는 폼을 바로 열고, 작성 모드는 버튼으로 토글
  const [isOpen, setIsOpen] = useState(isEditMode);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setIsPending(true);
    try {
      const result = isEditMode
        ? await updateAnnouncement(announcement!.id, eventId, {
            title,
            content,
            isPinned,
          })
        : await createAnnouncement(eventId, { title, content, isPinned });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(
        isEditMode ? "공지가 수정되었습니다." : "공지가 등록되었습니다.",
      );

      // 작성 모드일 때 폼 초기화
      if (!isEditMode) {
        setTitle("");
        setContent("");
        setIsPinned(false);
        setIsOpen(false);
      }

      onSuccess?.();
    } finally {
      setIsPending(false);
    }
  }

  // 작성 모드에서 폼이 닫혀있을 때 버튼만 표시
  if (!isEditMode && !isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} className="w-full">
        + 공지 작성
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-4">
      <h3 className="font-semibold">
        {isEditMode ? "공지 수정" : "공지 작성"}
      </h3>
      <div className="space-y-1.5">
        <Label htmlFor="ann-title">제목</Label>
        <Input
          id="ann-title"
          placeholder="공지 제목"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          disabled={isPending}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ann-content">내용</Label>
        <Textarea
          id="ann-content"
          placeholder="공지 내용을 입력해주세요"
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
          disabled={isPending}
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="ann-pinned"
          checked={isPinned}
          onCheckedChange={(checked) => setIsPinned(checked === true)}
          disabled={isPending}
        />
        <Label htmlFor="ann-pinned" className="cursor-pointer">
          상단 고정
        </Label>
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isPending}>
          {isPending ? "저장 중..." : "등록"}
        </Button>
        {/* 작성 모드에서만 취소 버튼 표시 (수정 모드는 부모가 토글 제어) */}
        {!isEditMode && (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setIsOpen(false)}
            disabled={isPending}
          >
            취소
          </Button>
        )}
      </div>
    </form>
  );
}
