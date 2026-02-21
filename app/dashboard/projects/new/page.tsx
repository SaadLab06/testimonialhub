import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { canCreateProject } from "@/lib/plan-limits";
import { UpgradePrompt } from "@/components/shared/UpgradePrompt";
import { NewProjectForm } from "./NewProjectForm";

export default async function NewProjectPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Get user profile for plan check
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .single();

  const plan = (profile?.plan as "free" | "pro" | "agency") ?? "free";

  // Count existing projects
  const { count } = await supabase
    .from("projects")
    .select("*", { count: "exact", head: true })
    .eq("owner_id", user.id);

  const canCreate = canCreateProject(plan, count ?? 0);

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">
          Create New Project
        </h1>
        <p className="text-muted-foreground mt-1">
          Set up a new project to start collecting testimonials.
        </p>
      </div>

      {!canCreate ? (
        <UpgradePrompt message="You've reached the maximum number of projects for your current plan. Upgrade to create more projects." />
      ) : (
        <NewProjectForm />
      )}
    </div>
  );
}
