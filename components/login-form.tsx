"use client";

import { useState } from "react";

import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

function getSafeNext(raw: string | null): string {
  if (!raw) return "/dashboard";
  // 오픈 리디렉션 방지: 내부 경로만 허용
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return "/dashboard";
}

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [error, setError] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isKakaoLoading, setIsKakaoLoading] = useState(false);
  const searchParams = useSearchParams();
  const next = getSafeNext(searchParams.get("next"));

  const handleOAuthLogin = async (
    provider: "google" | "kakao",
    setLoading: (v: boolean) => void,
  ) => {
    const supabase = createClient();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader className="text-center">
          <div className="mb-2 text-4xl">🎉</div>
          <CardTitle className="text-2xl">모임에 오신 걸 환영해요</CardTitle>
          <CardDescription>소셜 계정으로 간편하게 시작하세요</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => handleOAuthLogin("google", setIsGoogleLoading)}
              disabled={isGoogleLoading || isKakaoLoading}
            >
              {isGoogleLoading ? (
                "이동 중..."
              ) : (
                <>
                  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Google로 계속하기
                </>
              )}
            </Button>

            <Button
              type="button"
              size="lg"
              className="w-full bg-[#FEE500] text-[#3C1E1E] hover:bg-[#FEE500]/90"
              onClick={() => handleOAuthLogin("kakao", setIsKakaoLoading)}
              disabled={isGoogleLoading || isKakaoLoading}
            >
              {isKakaoLoading ? (
                "이동 중..."
              ) : (
                <>
                  <svg
                    className="mr-2 h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M12 3C6.48 3 2 6.72 2 11.28c0 2.88 1.68 5.4 4.2 6.96l-.84 3.12 3.6-2.4c.96.24 1.92.36 3.04.36 5.52 0 10-3.72 10-8.28S17.52 3 12 3z" />
                  </svg>
                  카카오로 계속하기
                </>
              )}
            </Button>

            {error && (
              <p className="text-center text-sm text-destructive">⚠️ {error}</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
