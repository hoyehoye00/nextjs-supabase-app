"use client";

import { useState } from "react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function AnnouncementForm() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    toast.info("DB 연동 후 동작합니다.");
    setTitle("");
    setContent("");
    setIsPinned(false);
    setIsOpen(false);
  }

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} className="w-full">
        + 공지 작성
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-4">
      <h3 className="font-semibold">공지 작성</h3>
      <div className="space-y-1.5">
        <Label htmlFor="ann-title">제목</Label>
        <Input
          id="ann-title"
          placeholder="공지 제목"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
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
        />
      </div>
      <div className="flex items-center gap-2">
        <Checkbox
          id="ann-pinned"
          checked={isPinned}
          onCheckedChange={(checked) => setIsPinned(checked === true)}
        />
        <Label htmlFor="ann-pinned" className="cursor-pointer">
          상단 고정
        </Label>
      </div>
      <div className="flex gap-2">
        <Button type="submit" size="sm">
          등록
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => setIsOpen(false)}
        >
          취소
        </Button>
      </div>
    </form>
  );
}
