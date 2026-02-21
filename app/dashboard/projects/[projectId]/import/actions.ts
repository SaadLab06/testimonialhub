"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod/v4";

const manualImportSchema = z.object({
  submitter_name: z.string().min(1, "Name is required"),
  submitter_email: z.email("Invalid email").optional().or(z.literal("")),
  submitter_title: z.string().optional().or(z.literal("")),
  submitter_company: z.string().optional().or(z.literal("")),
  content: z.string().min(1, "Content is required"),
  rating: z.number().min(0).max(5).optional(),
  source_url: z.url("Invalid URL").optional().or(z.literal("")),
  source_date: z.string().optional().or(z.literal("")),
  tags: z.array(z.string()).optional(),
});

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

export async function importManualTestimonial(
  projectId: string,
  formData: FormData
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const rawTags = formData.get("tags") as string;
  const tagsArray = rawTags
    ? rawTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const ratingValue = formData.get("rating");
  const parsed = manualImportSchema.safeParse({
    submitter_name: formData.get("submitter_name") as string,
    submitter_email: formData.get("submitter_email") as string,
    submitter_title: formData.get("submitter_title") as string,
    submitter_company: formData.get("submitter_company") as string,
    content: formData.get("content") as string,
    rating: ratingValue ? Number(ratingValue) : undefined,
    source_url: formData.get("source_url") as string,
    source_date: formData.get("source_date") as string,
    tags: tagsArray,
  });

  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => i.message).join(", ");
    return { success: false, error: errors };
  }

  const data = parsed.data;

  const { error } = await supabase.from("testimonials").insert({
    project_id: projectId,
    submitter_name: data.submitter_name,
    submitter_email: data.submitter_email || null,
    submitter_title: data.submitter_title || null,
    submitter_company: data.submitter_company || null,
    content: data.content,
    rating: data.rating ?? null,
    source: "import_manual" as const,
    source_url: data.source_url || null,
    source_date: data.source_date || null,
    type: "imported" as const,
    status: "approved" as const,
    is_featured: false,
    tags: data.tags ?? [],
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/dashboard/projects/${projectId}`);
  return { success: true, error: null };
}

const csvRowSchema = z.object({
  name: z.string().min(1),
  email: z.string().optional(),
  title: z.string().optional(),
  company: z.string().optional(),
  rating: z.number().min(0).max(5).optional(),
  content: z.string().min(1),
  source_url: z.string().optional(),
  tags: z.string().optional(),
});

export async function importCsvTestimonials(
  projectId: string,
  rows: Array<{
    name: string;
    email?: string;
    title?: string;
    company?: string;
    rating?: number;
    content: string;
    source_url?: string;
    tags?: string;
  }>
) {
  const { supabase, user } = await getAuthenticatedUser();
  await verifyProjectOwnership(supabase, projectId, user.id);

  const validRows: Array<Record<string, unknown>> = [];
  const errors: string[] = [];
  let skipped = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const parsed = csvRowSchema.safeParse(row);

    if (!parsed.success) {
      const msgs = parsed.error.issues.map((iss) => iss.message).join("; ");
      errors.push(`Row ${i + 1}: ${msgs}`);
      skipped++;
      continue;
    }

    const d = parsed.data;
    const tagsArray = d.tags
      ? d.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    validRows.push({
      project_id: projectId,
      submitter_name: d.name,
      submitter_email: d.email || null,
      submitter_title: d.title || null,
      submitter_company: d.company || null,
      content: d.content,
      rating: d.rating ?? null,
      source: "import_csv",
      source_url: d.source_url || null,
      type: "imported",
      status: "approved",
      is_featured: false,
      tags: tagsArray,
    });
  }

  let imported = 0;

  if (validRows.length > 0) {
    const batchSize = 50;
    for (let i = 0; i < validRows.length; i += batchSize) {
      const batch = validRows.slice(i, i + batchSize);
      const { error } = await supabase.from("testimonials").insert(batch);
      if (error) {
        errors.push(`Batch insert error: ${error.message}`);
        skipped += batch.length;
      } else {
        imported += batch.length;
      }
    }
  }

  revalidatePath(`/dashboard/projects/${projectId}`);
  return { imported, skipped, errors };
}
