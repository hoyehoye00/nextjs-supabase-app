"use client";

import { useState, useTransition } from "react";

import { toast } from "sonner";

import { cancelEvent, updateEvent } from "@/app/events/actions";
import { EventForm } from "@/components/event-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { createClient } from "@/lib/supabase/client";
import type { EventFormValues } from "@/lib/validations/event";

type EditEventClientProps = {
  eventId: string;
  defaultValues: Partial<EventFormValues>;
  defaultThumbnailUrl: string | null;
};

export function EditEventClient({
  eventId,
  defaultValues,
  defaultThumbnailUrl,
}: EditEventClientProps) {
  const [isPending, startTransition] = useTransition();
  const [isCancelPending, startCancelTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);

  function handleSubmit(values: EventFormValues) {
    startTransition(async () => {
      const { thumbnail_file, ...rest } = values;
      let thumbnail_url: string | null = defaultThumbnailUrl;

      if (thumbnail_file) {
        const supabase = createClient();
        const { data: userData } = await supabase.auth.getUser();
        const userId = userData.user?.id;
        if (!userId) {
          toast.error("로그인이 필요합니다.");
          return;
        }

        const ext = thumbnail_file.name.split(".").pop();
        const path = `${userId}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("event-thumbnails")
          .upload(path, thumbnail_file);

        if (uploadError) {
          toast.error("이미지 업로드에 실패했습니다.");
          return;
        }

        thumbnail_url = supabase.storage
          .from("event-thumbnails")
          .getPublicUrl(path).data.publicUrl;
      }

      const result = await updateEvent(eventId, { ...rest, thumbnail_url });
      if (result && !result.success) {
        toast.error(result.error);
      }
    });
  }

  function handleCancel() {
    startCancelTransition(async () => {
      const result = await cancelEvent(eventId);
      if (result && !result.success) {
        toast.error(result.error);
        setDialogOpen(false);
      }
    });
  }

  return (
    <div className="space-y-8">
      <EventForm
        onSubmit={handleSubmit}
        defaultValues={defaultValues}
        defaultThumbnailUrl={defaultThumbnailUrl}
        submitLabel={isPending ? "저장 중..." : "저장하기"}
      />

      <div className="border-t pt-6">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive" className="w-full">
              모임 취소
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>모임을 취소하시겠어요?</DialogTitle>
              <DialogDescription>
                취소된 모임은 복구할 수 없습니다. 참여자들에게 미리 안내해
                주세요.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={isCancelPending}
              >
                돌아가기
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancel}
                disabled={isCancelPending}
              >
                {isCancelPending ? "취소 중..." : "모임 취소 확인"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
