"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { slugify } from "@/lib/utils";
import { canCreateProject } from "@/lib/plan-limits";
import { z } from "zod/v4";

const createProjectSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  website_url: z.string().url().optional().or(z.literal("")),
  primary_color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#D4A853"),
});

export async function createProject(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Get user profile for plan check
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", user.id)
    .single();

  const plan = (profile?.plan as "free" | "pro" | "agency") ?? "free";

  // Count existing projects
  const { count } = await supabase
    .from("projects")
    .select("*", { count: "exact", head: true })
    .eq("owner_id", user.id);

  if (!canCreateProject(plan, count ?? 0)) {
    throw new Error(
      "Plan limit reached. Please upgrade to create more projects."
    );
  }

  // Validate input
  const parsed = createProjectSchema.safeParse({
    name: formData.get("name"),
    website_url: formData.get("website_url"),
    primary_color: formData.get("primary_color"),
  });

  if (!parsed.success) {
    throw new Error(parsed.error.issues[0].message);
  }

  // Generate unique slug
  let slug = slugify(parsed.data.name);
  const { data: existing } = await supabase
    .from("projects")
    .select("slug")
    .eq("slug", slug)
    .single();

  if (existing) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  // Create project
  const { data: project, error } = await supabase
    .from("projects")
    .insert({
      owner_id: user.id,
      name: parsed.data.name,
      slug,
      website_url: parsed.data.website_url || null,
      primary_color: parsed.data.primary_color,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/projects");
  redirect(`/dashboard/projects/${project.id}`);
}

export async function deleteProject(projectId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard/projects");
  redirect("/dashboard/projects");
}

export async function updateProject(projectId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = formData.get("name") as string;
  const website_url = formData.get("website_url") as string;
  const primary_color = formData.get("primary_color") as string;
  const thank_you_message = formData.get("thank_you_message") as string;

  const { error } = await supabase
    .from("projects")
    .update({
      name,
      website_url: website_url || null,
      primary_color,
      thank_you_message,
    })
    .eq("id", projectId)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath(`/dashboard/projects/${projectId}`);
  revalidatePath(`/dashboard/projects/${projectId}/settings`);
}

export async function updateProjectQuestions(
  projectId: string,
  questions: string[]
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("projects")
    .update({ questions })
    .eq("id", projectId)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath(`/dashboard/projects/${projectId}/settings`);
}
