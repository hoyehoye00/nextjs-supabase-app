"use client";

import { useTransition } from "react";

import { toast } from "sonner";

import { createEvent } from "@/app/events/actions";
import { EventForm } from "@/components/event-form";
import { createClient } from "@/lib/supabase/client";
import type { EventFormValues } from "@/lib/validations/event";

export function NewEventClient() {
  const [isPending, startTransition] = useTransition();

  function handleSubmit(values: EventFormValues) {
    startTransition(async () => {
      const { thumbnail_file, ...rest } = values;
      let thumbnail_url: string | null = null;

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

      const result = await createEvent({ ...rest, thumbnail_url });
      if (result && !result.success) {
        toast.error(result.error);
      }
    });
  }

  return (
    <EventForm
      onSubmit={handleSubmit}
      submitLabel={isPending ? "생성 중..." : "모임 만들기"}
    />
  );
}
