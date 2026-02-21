import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { getAppUrl } from "@/lib/utils";
import { CollectLinkCard } from "./CollectLinkCard";

export default async function CollectPage({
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
    .select("slug, name, questions, thank_you_message")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .single();

  if (!project) notFound();

  const collectUrl = `${getAppUrl()}/collect/${project.slug}`;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-lg font-semibold text-foreground">
          Collect Testimonials
        </h2>
        <p className="mt-1 text-muted-foreground">
          Share your collection form link with customers to gather testimonials.
        </p>
      </div>

      <CollectLinkCard collectUrl={collectUrl} projectName={project.name} />

      {/* Email template */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="font-semibold text-foreground">Email Template</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Copy this email template to request testimonials from your customers.
        </p>
        <div className="mt-4 rounded-lg bg-muted p-4">
          <pre className="whitespace-pre-wrap font-mono text-sm text-foreground">
            {`Hi [Customer Name],

Thank you for being a valued customer of ${project.name}!

We'd love to hear about your experience. It only takes a couple of minutes:

${collectUrl}

Your feedback helps us improve and helps others discover ${project.name}.

Thank you!
The ${project.name} Team`}
          </pre>
        </div>
      </div>

      {/* Form preview info */}
      <div className="rounded-xl border border-border bg-card p-6">
        <h3 className="font-semibold text-foreground">Form Settings</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Customize your form questions and thank-you message in{" "}
          <a
            href={`/dashboard/projects/${projectId}/settings`}
            className="text-primary hover:underline"
          >
            Project Settings
          </a>
          .
        </p>
        <div className="mt-4 space-y-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Questions ({project.questions?.length || 0})
            </p>
            {project.questions && project.questions.length > 0 ? (
              <ul className="mt-1 space-y-1">
                {project.questions.map((q: string, i: number) => (
                  <li key={i} className="text-sm text-foreground">
                    {i + 1}. {q}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                No custom questions set.
              </p>
            )}
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Thank-you message
            </p>
            <p className="mt-1 text-sm text-foreground">
              {project.thank_you_message || "Default thank-you message"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
