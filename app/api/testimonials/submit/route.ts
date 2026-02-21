import { createAdminClient } from "@/lib/supabase/admin";
import { canSubmitTestimonial } from "@/lib/plan-limits";
import { NextResponse } from "next/server";
import { z } from "zod/v4";

const submitSchema = z.object({
  project_id: z.string().uuid(),
  submitter_name: z.string().min(1).max(100),
  submitter_email: z.email().optional(),
  submitter_title: z.string().max(100).optional(),
  submitter_company: z.string().max(100).optional(),
  submitter_social_url: z.url().optional(),
  rating: z.number().int().min(1).max(5).optional(),
  content: z.string().min(1).max(5000).optional(),
  type: z.enum(["text", "video"]).default("text"),
  video_url: z.string().optional(),
  video_thumbnail_url: z.string().optional(),
  video_duration: z.number().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = submitSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid submission data", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const supabase = createAdminClient();

    // Fetch project and owner profile for plan limit checks
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id, owner_id, name")
      .eq("id", data.project_id)
      .single();

    if (projectError || !project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("plan")
      .eq("id", project.owner_id)
      .single();

    const plan = profile?.plan || "free";

    // Count existing testimonials for this project
    const { count } = await supabase
      .from("testimonials")
      .select("*", { count: "exact", head: true })
      .eq("project_id", data.project_id);

    if (!canSubmitTestimonial(plan as "free" | "pro" | "agency", count || 0)) {
      return NextResponse.json(
        { error: "This project has reached its testimonial limit" },
        { status: 403 }
      );
    }

    // Require at least content or video
    if (!data.content && data.type !== "video") {
      return NextResponse.json(
        { error: "Testimonial must include text content or a video" },
        { status: 400 }
      );
    }

    // Insert testimonial
    const { data: testimonial, error: insertError } = await supabase
      .from("testimonials")
      .insert({
        project_id: data.project_id,
        submitter_name: data.submitter_name,
        submitter_email: data.submitter_email || null,
        submitter_title: data.submitter_title || null,
        submitter_company: data.submitter_company || null,
        submitter_social_url: data.submitter_social_url || null,
        type: data.type,
        content: data.content || null,
        rating: data.rating || null,
        video_url: data.video_url || null,
        video_thumbnail_url: data.video_thumbnail_url || null,
        video_duration: data.video_duration || null,
        source: "form",
        status: "pending",
        is_featured: false,
        tags: [],
      })
      .select()
      .single();

    if (insertError) {
      console.error("Failed to insert testimonial:", insertError);
      return NextResponse.json(
        { error: "Failed to save testimonial" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, testimonial }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
