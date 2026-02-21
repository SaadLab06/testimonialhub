import { createAdminClient } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { WallOfLove } from "@/components/public/WallOfLove";
import type { Project, Testimonial } from "@/lib/types";

interface WallPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: WallPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createAdminClient();
  const { data: project } = await supabase
    .from("projects")
    .select("name")
    .eq("slug", slug)
    .single();

  if (!project) return { title: "Not Found" };

  return {
    title: `${project.name} — Customer Testimonials`,
    description: `See what customers are saying about ${project.name}`,
  };
}

export default async function WallPage({ params }: WallPageProps) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!project) notFound();

  const { data: testimonials } = await supabase
    .from("testimonials")
    .select("*")
    .eq("project_id", project.id)
    .eq("status", "approved")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <WallOfLove
      project={project as Project}
      testimonials={(testimonials || []) as Testimonial[]}
    />
  );
}
