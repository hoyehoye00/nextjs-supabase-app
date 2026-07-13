import { ProfileNicknameClient } from "@/app/dashboard/profile/client";
import { createClient } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData!.claims.sub;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email")
    .eq("id", userId)
    .single();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">프로필</h1>
        <p className="mt-1 text-sm text-muted-foreground">{profile?.email}</p>
      </div>
      <ProfileNicknameClient defaultValue={profile?.full_name ?? ""} />
    </div>
  );
}
