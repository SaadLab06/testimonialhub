import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import type { Testimonial } from "@/lib/types";
import { TestimonialsView } from "./TestimonialsView";

export default async function TestimonialsPage({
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

  // Verify project ownership
  const { data: project } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .single();

  if (!project) redirect("/dashboard");

  // Fetch testimonials
  const { data: testimonials } = await supabase
    .from("testimonials")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  const items = (testimonials || []) as Testimonial[];

  const counts = {
    total: items.length,
    pending: items.filter((t) => t.status === "pending").length,
    approved: items.filter((t) => t.status === "approved").length,
    rejected: items.filter((t) => t.status === "rejected").length,
  };

  return <TestimonialsView testimonials={items} counts={counts} />;
}
