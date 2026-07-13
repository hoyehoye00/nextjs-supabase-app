"use client";

import { useState } from "react";

import { ChevronDown, ChevronUp, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { deleteAnnouncement } from "@/app/events/actions";
import { AnnouncementForm } from "@/components/announcement-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AnnouncementRow } from "@/lib/types";

type AnnouncementCardProps = {
  announcement: AnnouncementRow;
  isOrganizer: boolean;
  eventId: string;
};

export function AnnouncementCard({
  announcement,
  isOrganizer,
  eventId,
}: AnnouncementCardProps) {
  const [expanded, setExpanded] = useState(announcement.is_pinned);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const formattedDate = new Date(announcement.created_at).toLocaleDateString(
    "ko-KR",
    { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" },
  );

  // 수정 모드: AnnouncementForm을 수정 모드로 렌더링
  if (isEditing) {
    return (
      <AnnouncementForm
        eventId={eventId}
        announcement={announcement}
        onSuccess={() => setIsEditing(false)}
      />
    );
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      const result = await deleteAnnouncement(announcement.id, eventId);
      if (!result.success) {
        toast.error(result.error);
      } else {
        toast.success("공지가 삭제되었습니다.");
      }
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  }

  return (
    <>
      <Card
        className={
          announcement.is_pinned ? "border-primary/50 bg-primary/5" : ""
        }
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {announcement.is_pinned && (
                  <Badge variant="secondary" className="text-xs">
                    고정
                  </Badge>
                )}
                <p className="font-medium">{announcement.title}</p>
              </div>
              <p className="text-xs text-muted-foreground">{formattedDate}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {isOrganizer && (
                <>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={() => setIsEditing(true)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => setShowDeleteDialog(true)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </>
              )}
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={() => setExpanded((prev) => !prev)}
              >
                {expanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
          {expanded && (
            <p className="mt-3 text-sm whitespace-pre-wrap text-muted-foreground">
              {announcement.content}
            </p>
          )}
        </CardContent>
      </Card>

      {/* 삭제 확인 다이얼로그 */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>공지 삭제</DialogTitle>
            <DialogDescription>
              정말로 이 공지를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={isDeleting}
            >
              취소
            </Button>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? "삭제 중..." : "삭제"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
