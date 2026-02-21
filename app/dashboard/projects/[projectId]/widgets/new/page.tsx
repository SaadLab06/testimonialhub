import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { Testimonial } from "@/lib/types";
import { WidgetForm } from "./WidgetForm";

export default async function NewWidgetPage({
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

  // Fetch some approved testimonials for preview
  const { data: testimonials } = await supabase
    .from("testimonials")
    .select("*")
    .eq("project_id", projectId)
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">
          Create Widget
        </h2>
        <p className="text-muted-foreground mt-1">
          Design a new widget to showcase testimonials on your website.
        </p>
      </div>
      <WidgetForm
        projectId={projectId}
        testimonials={(testimonials as Testimonial[]) ?? []}
      />
    </div>
  );
}
