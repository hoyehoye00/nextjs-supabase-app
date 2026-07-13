import { NicknameOnboardingClient } from "@/app/auth/nickname/client";

export default function NicknamePage() {
  return (
    <div className="mx-auto max-w-sm space-y-6 px-4 py-12">
      <div>
        <h1 className="text-xl font-bold">닉네임을 설정해주세요</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          모임에서 사용할 닉네임을 입력해주세요
        </p>
      </div>
      <NicknameOnboardingClient />
    </div>
  );
}
