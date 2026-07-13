import { z } from "zod";

export const eventSchema = z.object({
  title: z.string().min(2, "모임 이름은 2자 이상이어야 합니다"),
  event_date: z.string().min(1, "날짜를 선택해주세요"),
  event_time: z.string().min(1, "시간을 선택해주세요"),
  location_name: z.string().optional(),
  location_url: z
    .string()
    .url("올바른 URL을 입력해주세요")
    .optional()
    .or(z.literal("")),
  max_capacity: z
    .number()
    .min(2, "최소 2명 이상이어야 합니다")
    .max(100, "최대 100명까지 가능합니다"),
  fee_amount: z.number().min(0, "참가비는 0원 이상이어야 합니다"),
  fee_account: z.string().optional(),
  description: z.string().optional(),
  thumbnail_file: z
    .custom<File>((v) => typeof File === "undefined" || v instanceof File, {
      message: "이미지 파일만 업로드할 수 있습니다",
    })
    .optional()
    .nullable(),
});

export type EventFormValues = z.infer<typeof eventSchema>;
