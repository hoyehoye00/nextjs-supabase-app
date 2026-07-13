"use client";

import { useEffect, useState, useTransition } from "react";

import { useRouter } from "next/navigation";

import { toast } from "sonner";

import { updateNickname } from "@/app/auth/actions";
import { NicknameForm } from "@/components/nickname-form";
import { createClient } from "@/lib/supabase/client";
import type { NicknameFormValues } from "@/lib/validations/profile";

type PendingSignup = { email: string; password: string };

export function NicknameOnboardingClient() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const pending = sessionStorage.getItem("pending-signup");
    if (pending) {
      setIsChecking(false);
      return;
    }

    const supabase = createClient();
    supabase.auth.getClaims().then(({ data }) => {
      if (!data?.claims) {
        router.replace("/auth/login");
        return;
      }
      setIsChecking(false);
    });
  }, [router]);

  function handleSubmit(values: NicknameFormValues) {
    startTransition(async () => {
      const pendingRaw = sessionStorage.getItem("pending-signup");

      if (pendingRaw) {
        const pending = JSON.parse(pendingRaw) as PendingSignup;
        const supabase = createClient();

        const { data, error } = await supabase.auth.signUp({
          email: pending.email,
          password: pending.password,
          options: {
            data: { full_name: values.nickname },
            emailRedirectTo: `${window.location.origin}/auth/confirm?next=${encodeURIComponent("/dashboard")}`,
          },
        });

        if (error) {
          toast.error(error.message);
          return;
        }

        // Supabase는 이메일 열거 공격 방지를 위해 이미 가입된 이메일에도 에러 없이 200을 반환한다.
        // 신규 가입이면 identities 배열에 항목이 채워지고, 이미 가입된 이메일이면 빈 배열이 온다.
        if (data.user && data.user.identities?.length === 0) {
          toast.error(
            "이미 가입된 이메일입니다. 로그인을 시도하거나 비밀번호를 재설정해주세요.",
          );
          return;
        }

        sessionStorage.removeItem("pending-signup");
        router.push("/auth/sign-up-success");
        return;
      }

      const result = await updateNickname(values.nickname);
      if (result.success) {
        router.push("/dashboard");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  }

  if (isChecking) {
    return null;
  }

  return (
    <NicknameForm
      onSubmit={handleSubmit}
      isSubmitting={isPending}
      submitLabel={isPending ? "처리 중..." : "다음"}
    />
  );
}
