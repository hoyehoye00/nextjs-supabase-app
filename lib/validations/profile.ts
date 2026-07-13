import { z } from "zod";

export const nicknameSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(2, "닉네임은 2자 이상이어야 합니다")
    .max(20, "닉네임은 20자 이하여야 합니다"),
});

export type NicknameFormValues = z.infer<typeof nicknameSchema>;
