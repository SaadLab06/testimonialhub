import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import type { Widget, Testimonial } from "@/lib/types";
import { WidgetEditor } from "./WidgetEditor";

export default async function WidgetEditPage({
  params,
}: {
  params: Promise<{ projectId: string; widgetId: string }>;
}) {
  const { projectId, widgetId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Fetch widget
  const { data: widget } = await supabase
    .from("widgets")
    .select("*")
    .eq("id", widgetId)
    .eq("project_id", projectId)
    .single();

  if (!widget) notFound();

  // Fetch approved testimonials for preview
  const { data: testimonials } = await supabase
    .from("testimonials")
    .select("*")
    .eq("project_id", projectId)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">Edit Widget</h2>
        <p className="text-muted-foreground mt-1">
          Customize your widget and get the embed code.
        </p>
      </div>
      <WidgetEditor
        widget={widget as Widget}
        testimonials={(testimonials as Testimonial[]) ?? []}
        projectId={projectId}
      />
    </div>
  );
}
