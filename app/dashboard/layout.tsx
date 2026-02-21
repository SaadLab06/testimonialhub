import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import type { Profile } from "@/lib/types";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  // Fallback profile if DB hasn't been set up yet
  const userProfile: Profile = profile ?? {
    id: user.id,
    full_name:
      user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "User",
    email: user.email ?? "",
    avatar_url: user.user_metadata?.avatar_url ?? null,
    plan: "free" as const,
    stripe_customer_id: null,
    stripe_subscription_id: null,
    stripe_price_id: null,
    subscription_status: "inactive" as const,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop sidebar - hidden on mobile */}
      <div className="hidden lg:block">
        <Sidebar profile={userProfile} />
      </div>

      <div className="flex flex-1 flex-col overflow-hidden">
        <Header profile={userProfile} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-10">
          <div className="mx-auto max-w-[1200px]">{children}</div>
        </main>
      </div>

      {/* Mobile nav */}
      <MobileNav profile={userProfile} />
    </div>
  );
}
