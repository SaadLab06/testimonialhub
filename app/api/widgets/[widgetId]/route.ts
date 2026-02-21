import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders,
  });
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ widgetId: string }> }
) {
  try {
    const { widgetId } = await params;
    const supabase = createAdminClient();

    // Fetch widget
    const { data: widget, error: widgetError } = await supabase
      .from("widgets")
      .select("*")
      .eq("id", widgetId)
      .single();

    if (widgetError || !widget) {
      return NextResponse.json(
        { error: "Widget not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    // Build testimonials query
    let query = supabase
      .from("testimonials")
      .select("*")
      .eq("project_id", widget.project_id)
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    // Apply filters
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

    const { data: testimonials, error: testimonialsError } = await query;

    if (testimonialsError) {
      return NextResponse.json(
        { error: "Failed to fetch testimonials" },
        { status: 500, headers: corsHeaders }
      );
    }

    return NextResponse.json(
      { widget, testimonials: testimonials ?? [] },
      {
        headers: {
          ...corsHeaders,
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: corsHeaders }
    );
  }
}
