import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { Widget } from "@/lib/types";
import { WidgetsList } from "./WidgetsList";

export default async function WidgetsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: widgets } = await supabase
    .from("widgets")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">Widgets</h2>
        <p className="text-muted-foreground mt-1">
          Create and manage embeddable widgets to display testimonials on your
          website.
        </p>
      </div>
      <WidgetsList
        widgets={(widgets as Widget[]) ?? []}
        projectId={projectId}
      />
    </div>
  );
}
