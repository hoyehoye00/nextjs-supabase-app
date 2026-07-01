"use client";

import { useState } from "react";

import { ChevronDown, ChevronUp, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { MockAnnouncement } from "@/lib/mock/types";

type AnnouncementCardProps = {
  announcement: MockAnnouncement;
  isOrganizer: boolean;
};

export function AnnouncementCard({
  announcement,
  isOrganizer,
}: AnnouncementCardProps) {
  const [expanded, setExpanded] = useState(announcement.is_pinned);

  const formattedDate = new Date(announcement.created_at).toLocaleDateString(
    "ko-KR",
    { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" },
  );

  function handleEdit() {
    toast.info("DB 연동 후 동작합니다.");
  }

  function handleDelete() {
    toast.info("DB 연동 후 동작합니다.");
  }

  return (
    <Card
      className={announcement.is_pinned ? "border-primary/50 bg-primary/5" : ""}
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
                  onClick={handleEdit}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-destructive hover:text-destructive"
                  onClick={handleDelete}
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
          <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
            {announcement.content}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
