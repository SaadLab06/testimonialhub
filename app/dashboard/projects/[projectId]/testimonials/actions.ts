"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import type { TestimonialStatus } from "@/lib/types";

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

export async function approveTestimonial(
  testimonialId: string,
  projectId: string
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const { error } = await supabase
    .from("testimonials")
    .update({ status: "approved", updated_at: new Date().toISOString() })
    .eq("id", testimonialId)
    .eq("project_id", projectId);

  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/projects/${projectId}/testimonials`);
}

export async function rejectTestimonial(
  testimonialId: string,
  projectId: string
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const { error } = await supabase
    .from("testimonials")
    .update({ status: "rejected", updated_at: new Date().toISOString() })
    .eq("id", testimonialId)
    .eq("project_id", projectId);

  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/projects/${projectId}/testimonials`);
}

export async function deleteTestimonial(
  testimonialId: string,
  projectId: string
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const { error } = await supabase
    .from("testimonials")
    .delete()
    .eq("id", testimonialId)
    .eq("project_id", projectId);

  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/projects/${projectId}/testimonials`);
}

export async function toggleFeatured(
  testimonialId: string,
  projectId: string
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const { data: testimonial } = await supabase
    .from("testimonials")
    .select("is_featured")
    .eq("id", testimonialId)
    .eq("project_id", projectId)
    .single();

  if (!testimonial) throw new Error("Testimonial not found");

  const { error } = await supabase
    .from("testimonials")
    .update({
      is_featured: !testimonial.is_featured,
      updated_at: new Date().toISOString(),
    })
    .eq("id", testimonialId)
    .eq("project_id", projectId);

  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/projects/${projectId}/testimonials`);
}

export async function updateTestimonialTags(
  testimonialId: string,
  projectId: string,
  tags: string[]
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const { error } = await supabase
    .from("testimonials")
    .update({ tags, updated_at: new Date().toISOString() })
    .eq("id", testimonialId)
    .eq("project_id", projectId);

  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/projects/${projectId}/testimonials`);
}

export async function bulkUpdateStatus(
  testimonialIds: string[],
  projectId: string,
  status: TestimonialStatus
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const { error } = await supabase
    .from("testimonials")
    .update({ status, updated_at: new Date().toISOString() })
    .in("id", testimonialIds)
    .eq("project_id", projectId);

  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/projects/${projectId}/testimonials`);
}

export async function bulkDelete(
  testimonialIds: string[],
  projectId: string
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const { error } = await supabase
    .from("testimonials")
    .delete()
    .in("id", testimonialIds)
    .eq("project_id", projectId);

  if (error) throw new Error(error.message);
  revalidatePath(`/dashboard/projects/${projectId}/testimonials`);
}
