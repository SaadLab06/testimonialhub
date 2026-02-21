import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { ImportView } from "./ImportView";

export default async function ImportPage({
  params,
}: {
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
    .select("id, name")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .single();

  if (!project) notFound();

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">
          Import Testimonials
        </h2>
        <p className="text-muted-foreground mt-1">
          Add testimonials manually, upload a CSV file, or import from social
          media.
        </p>
      </div>
      <ImportView projectId={projectId} />
    </div>
  );
}
