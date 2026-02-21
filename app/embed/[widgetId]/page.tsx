import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Widget, Testimonial } from "@/lib/types";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";

export default async function EmbedPage({
  params,
}: {
  params: Promise<{ widgetId: string }>;
}) {
  const { widgetId } = await params;
  const supabase = createAdminClient();

  // Fetch widget
  const { data: widget, error: widgetError } = await supabase
    .from("widgets")
    .select("*")
    .eq("id", widgetId)
    .single();

  if (widgetError || !widget) notFound();

  // Build testimonials query
  let query = supabase
    .from("testimonials")
    .select("*")
    .eq("project_id", widget.project_id)
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (widget.only_featured) {
    query = query.eq("is_featured", true);
  }

  if (widget.filter_min_rating > 0) {
    query = query.gte("rating", widget.filter_min_rating);
  }

  if (widget.filter_tags && widget.filter_tags.length > 0) {
    query = query.overlaps("tags", widget.filter_tags);
  }

  if (widget.max_testimonials > 0) {
    query = query.limit(widget.max_testimonials);
  }

  const { data: testimonials } = await query;

  return (
    <div
      className="min-h-screen p-6"
      data-theme={widget.theme === "auto" ? undefined : widget.theme}
      style={{
        backgroundColor:
          widget.theme === "light" ? "#FAFAF8" : "#0A0A0B",
      }}
    >
      <WidgetRenderer
        widget={widget as Widget}
        testimonials={(testimonials as Testimonial[]) ?? []}
      />
    </div>
  );
}
