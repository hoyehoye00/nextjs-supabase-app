"use client";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type EventFormValues, eventSchema } from "@/lib/validations/event";

type EventFormProps = {
  onSubmit?: (values: EventFormValues) => void;
  defaultValues?: Partial<EventFormValues>;
  submitLabel?: string;
};

export function EventForm({
  onSubmit,
  defaultValues,
  submitLabel = "모임 만들기",
}: EventFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      max_capacity: 20,
      fee_amount: 0,
      ...defaultValues,
    },
  });

  function handleFormSubmit(values: EventFormValues) {
    if (onSubmit) {
      onSubmit(values);
    } else {
      console.log(values);
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="title">
          모임 이름 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          placeholder="예: 7월 치맥 번개 모임"
          {...register("title")}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="event_date">
            날짜 <span className="text-destructive">*</span>
          </Label>
          <Input id="event_date" type="date" {...register("event_date")} />
          {errors.event_date && (
            <p className="text-sm text-destructive">
              {errors.event_date.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="event_time">
            시간 <span className="text-destructive">*</span>
          </Label>
          <Input id="event_time" type="time" {...register("event_time")} />
          {errors.event_time && (
            <p className="text-sm text-destructive">
              {errors.event_time.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="location_name">장소 이름</Label>
        <Input
          id="location_name"
          placeholder="예: 홍대 맥주집"
          {...register("location_name")}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="location_url">지도 링크</Label>
        <Input
          id="location_url"
          type="url"
          placeholder="https://maps.google.com/..."
          {...register("location_url")}
        />
        {errors.location_url && (
          <p className="text-sm text-destructive">
            {errors.location_url.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="max_capacity">최대 인원</Label>
          <Input
            id="max_capacity"
            type="number"
            min={2}
            max={100}
            {...register("max_capacity", { valueAsNumber: true })}
          />
          {errors.max_capacity && (
            <p className="text-sm text-destructive">
              {errors.max_capacity.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="fee_amount">참가비 (원)</Label>
          <Input
            id="fee_amount"
            type="number"
            min={0}
            step={1000}
            {...register("fee_amount", { valueAsNumber: true })}
          />
          {errors.fee_amount && (
            <p className="text-sm text-destructive">
              {errors.fee_amount.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="fee_account">입금 계좌</Label>
        <Input
          id="fee_account"
          placeholder="예: 카카오뱅크 3333-01-1234567 홍길동"
          {...register("fee_account")}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description">모임 설명</Label>
        <Textarea
          id="description"
          placeholder="모임에 대한 간단한 설명을 입력해주세요"
          rows={4}
          {...register("description")}
        />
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
