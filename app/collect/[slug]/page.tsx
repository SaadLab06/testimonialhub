import { createAdminClient } from "@/lib/supabase/admin";
import { CollectionForm } from "@/components/forms/CollectionForm";
import { getMaxVideoDuration } from "@/lib/plan-limits";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Project, Profile } from "@/lib/types";

interface CollectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CollectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createAdminClient();
  const { data: project } = await supabase
    .from("projects")
    .select("name")
    .eq("slug", slug)
    .single();

  if (!project) return { title: "Not Found" };

  return {
    title: `Share Your Experience — ${project.name}`,
    description: `We'd love to hear about your experience with ${project.name}. Submit a testimonial in just a few minutes.`,
  };
}

export default async function CollectPage({ params }: CollectPageProps) {
  const { slug } = await params;
  const supabase = createAdminClient();

  // Fetch project by slug
  const { data: project, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !project) {
    notFound();
  }

  // Fetch owner's plan for video duration limits
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan")
    .eq("id", project.owner_id)
    .single();

  const plan = (profile?.plan || "free") as Profile["plan"];
  const maxVideoDuration = getMaxVideoDuration(plan);

  const typedProject = project as Project;

  return (
    <div
      data-theme="light"
      className="flex min-h-screen items-start justify-center bg-[var(--background)] px-4 py-12 sm:py-16"
    >
      <div className="w-full max-w-[580px]">
        {/* Header / branding */}
        <div className="mb-8 text-center">
          {typedProject.logo_url && (
            <img
              src={typedProject.logo_url}
              alt={typedProject.name}
              className="mx-auto mb-4 h-12 w-auto object-contain"
            />
          )}
          <h1 className="text-2xl font-bold text-[var(--text)]">
            {typedProject.name}
          </h1>
          <p className="mt-1 text-[var(--text-secondary)]">
            We&apos;d love to hear about your experience
          </p>
        </div>

        {/* Form card */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-md)] sm:p-8">
          <CollectionForm
            project={typedProject}
            maxVideoDuration={maxVideoDuration}
          />
        </div>

        {/* Branding footer */}
        <p className="mt-6 text-center text-xs text-[var(--text-tertiary)]">
          Powered by{" "}
          <a
            href="/"
            className="font-medium text-[var(--gold,#D4A853)] hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            TestimonialHub
          </a>
        </p>
      </div>
    </div>
  );
}
