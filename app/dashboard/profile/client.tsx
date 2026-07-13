"use client";

import { useTransition } from "react";

import { toast } from "sonner";

import { updateNickname } from "@/app/auth/actions";
import { NicknameForm } from "@/components/nickname-form";
import type { NicknameFormValues } from "@/lib/validations/profile";

export function ProfileNicknameClient({
  defaultValue,
}: {
  defaultValue: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleSubmit(values: NicknameFormValues) {
    startTransition(async () => {
      const result = await updateNickname(values.nickname);
      if (result.success) {
        toast.success("닉네임이 변경되었습니다");
      } else {
        toast.error(result.error);
      }
    });
  }

  return (
    <NicknameForm
      onSubmit={handleSubmit}
      defaultValue={defaultValue}
      isSubmitting={isPending}
      submitLabel={isPending ? "저장 중..." : "저장"}
    />
  );
}
