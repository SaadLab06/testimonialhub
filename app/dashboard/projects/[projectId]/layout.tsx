import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import type { Project } from "@/lib/types";
import { ProjectTabs } from "./ProjectTabs";

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .single();

  if (!project) notFound();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">{project.name}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          /{project.slug}
          {project.website_url && (
            <span className="ml-2">
              &middot;{" "}
              <a
                href={project.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                {project.website_url.replace(/^https?:\/\//, "")}
              </a>
            </span>
          )}
        </p>
      </div>

      <ProjectTabs projectId={projectId} />

      <div className="mt-6">{children}</div>
    </div>
  );
}
