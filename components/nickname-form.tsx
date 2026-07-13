"use client";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  type NicknameFormValues,
  nicknameSchema,
} from "@/lib/validations/profile";

type NicknameFormProps = {
  onSubmit: (values: NicknameFormValues) => void;
  defaultValue?: string;
  isSubmitting?: boolean;
  submitLabel?: string;
};

export function NicknameForm({
  onSubmit,
  defaultValue,
  isSubmitting,
  submitLabel = "저장",
}: NicknameFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NicknameFormValues>({
    resolver: zodResolver(nicknameSchema),
    defaultValues: { nickname: defaultValue ?? "" },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="nickname">
          닉네임 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="nickname"
          placeholder="사용하실 닉네임을 입력해주세요"
          {...register("nickname")}
        />
        {errors.nickname && (
          <p className="text-sm text-destructive">{errors.nickname.message}</p>
        )}
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {submitLabel}
      </Button>
    </form>
  );
}
