import { Suspense } from "react";

import Link from "next/link";
import { redirect } from "next/navigation";

import { LogoutButton } from "@/components/logout-button";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

async function AuthGuard({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: claimsData, error } = await supabase.auth.getClaims();

  if (error || !claimsData?.claims) {
    redirect("/auth/login");
  }

  return <>{children}</>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense>
      <AuthGuard>
        <div className="min-h-screen bg-background">
          <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
            <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
              <Link href="/dashboard" className="text-lg font-bold">
                🎉 모임
              </Link>
              <div className="flex items-center gap-2">
                <Link href="/dashboard/profile">
                  <Button variant="ghost" size="sm">
                    내 프로필
                  </Button>
                </Link>
                <LogoutButton />
              </div>
            </div>
          </header>
          <main className="mx-auto max-w-2xl px-4 py-6">{children}</main>
        </div>
      </AuthGuard>
    </Suspense>
  );
}
