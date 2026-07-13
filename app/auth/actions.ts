"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { nicknameSchema } from "@/lib/validations/profile";

type ActionResult = { success: true } | { success: false; error: string };

export async function updateNickname(nickname: string): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: claimsData, error: authError } =
    await supabase.auth.getClaims();
  if (authError || !claimsData?.claims) {
    return { success: false, error: "로그인이 필요합니다." };
  }

  const userId = claimsData.claims.sub;

  const parsed = nicknameSchema.safeParse({ nickname });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.nickname })
    .eq("id", userId);

  if (error) {
    return { success: false, error: "닉네임 저장에 실패했습니다." };
  }

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");
  return { success: true };
}
