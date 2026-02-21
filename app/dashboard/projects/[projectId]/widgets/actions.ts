"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { canCreateWidget } from "@/lib/plan-limits";
import type { WidgetType, WidgetTheme, WidgetLayout, CardStyle } from "@/lib/types";

interface WidgetData {
  name: string;
  type: WidgetType;
  theme: WidgetTheme;
  layout: WidgetLayout;
  columns: number;
  max_testimonials: number;
  show_rating: boolean;
  show_date: boolean;
  show_avatar: boolean;
  show_company: boolean;
  show_video: boolean;
  card_style: CardStyle;
  custom_css: string | null;
  filter_tags: string[];
  filter_min_rating: number;
  only_featured: boolean;
  show_branding: boolean;
}

async function getAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

async function verifyProjectOwnership(
  supabase: Awaited<ReturnType<typeof createClient>>,
  projectId: string,
  userId: string
) {
  const { data: project } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("owner_id", userId)
    .single();

  if (!project) {
    throw new Error("Project not found or unauthorized");
  }
  return project;
}

export async function createWidget(projectId: string, data: WidgetData) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  // Check plan limits
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .single();

  if (!profile) throw new Error("Profile not found");

  const { count } = await supabase
    .from("widgets")
    .select("*", { count: "exact", head: true })
    .eq("project_id", projectId);

  if (!canCreateWidget(profile.plan, count ?? 0)) {
    throw new Error(
      "Widget limit reached for your plan. Please upgrade to create more widgets."
    );
  }

  const { data: widget, error } = await supabase
    .from("widgets")
    .insert({
      project_id: projectId,
      name: data.name,
      type: data.type,
      theme: data.theme,
      layout: data.layout,
      columns: data.columns,
      max_testimonials: data.max_testimonials,
      show_rating: data.show_rating,
      show_date: data.show_date,
      show_avatar: data.show_avatar,
      show_company: data.show_company,
      show_video: data.show_video,
      card_style: data.card_style,
      custom_css: data.custom_css,
      filter_tags: data.filter_tags,
      filter_min_rating: data.filter_min_rating,
      only_featured: data.only_featured,
      show_branding: data.show_branding,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath(`/dashboard/projects/${projectId}/widgets`);
  return widget;
}

export async function updateWidget(
  widgetId: string,
  projectId: string,
  data: WidgetData
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const { error } = await supabase
    .from("widgets")
    .update({
      name: data.name,
      type: data.type,
      theme: data.theme,
      layout: data.layout,
      columns: data.columns,
      max_testimonials: data.max_testimonials,
      show_rating: data.show_rating,
      show_date: data.show_date,
      show_avatar: data.show_avatar,
      show_company: data.show_company,
      show_video: data.show_video,
      card_style: data.card_style,
      custom_css: data.custom_css,
      filter_tags: data.filter_tags,
      filter_min_rating: data.filter_min_rating,
      only_featured: data.only_featured,
      show_branding: data.show_branding,
      updated_at: new Date().toISOString(),
    })
    .eq("id", widgetId)
    .eq("project_id", projectId);

  if (error) throw new Error(error.message);

  revalidatePath(`/dashboard/projects/${projectId}/widgets`);
  revalidatePath(`/dashboard/projects/${projectId}/widgets/${widgetId}`);
}

export async function deleteWidget(widgetId: string, projectId: string) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const { error } = await supabase
    .from("widgets")
    .delete()
    .eq("id", widgetId)
    .eq("project_id", projectId);

  if (error) throw new Error(error.message);

  revalidatePath(`/dashboard/projects/${projectId}/widgets`);
}
