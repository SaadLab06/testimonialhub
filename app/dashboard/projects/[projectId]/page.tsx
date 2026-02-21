import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  MessageSquare,
  Clock,
  CheckCircle2,
  Eye,
  ExternalLink,
  LayoutGrid,
  Send,
} from "lucide-react";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default async function ProjectOverviewPage({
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

  // Fetch testimonial counts by status
  const { count: totalCount } = await supabase
    .from("testimonials")
    .select("*", { count: "exact", head: true })
    .eq("project_id", projectId);

  const { count: pendingCount } = await supabase
    .from("testimonials")
    .select("*", { count: "exact", head: true })
    .eq("project_id", projectId)
    .eq("status", "pending");

  const { count: approvedCount } = await supabase
    .from("testimonials")
    .select("*", { count: "exact", head: true })
    .eq("project_id", projectId)
    .eq("status", "approved");

  // Fetch widget views count
  const { count: viewsCount } = await supabase
    .from("widget_views")
    .select("*", { count: "exact", head: true })
    .eq("project_id", projectId);

  const stats = [
    {
      icon: MessageSquare,
      label: "Total Testimonials",
      value: totalCount ?? 0,
    },
    {
      icon: Clock,
      label: "Pending Review",
      value: pendingCount ?? 0,
    },
    {
      icon: CheckCircle2,
      label: "Approved",
      value: approvedCount ?? 0,
    },
    {
      icon: Eye,
      label: "Widget Views",
      value: viewsCount ?? 0,
    },
  ];

  return (
    <div className="space-y-8">
      <StatsCards stats={stats} />

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Quick Actions
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            href={`/dashboard/projects/${projectId}/collect`}
            className="group flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all hover:shadow-[var(--shadow-glow)] hover:-translate-y-0.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent">
              <Send className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                Collection Form
              </p>
              <p className="text-xs text-muted-foreground">
                Share your form link
              </p>
            </div>
            <ExternalLink className="ml-auto h-4 w-4 text-muted-foreground" />
          </Link>

          <Link
            href={`/dashboard/projects/${projectId}/widgets`}
            className="group flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all hover:shadow-[var(--shadow-glow)] hover:-translate-y-0.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent">
              <LayoutGrid className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                Wall of Love
              </p>
              <p className="text-xs text-muted-foreground">
                Manage your widgets
              </p>
            </div>
            <ExternalLink className="ml-auto h-4 w-4 text-muted-foreground" />
          </Link>

          <Link
            href={`/dashboard/projects/${projectId}/testimonials`}
            className="group flex items-center gap-3 rounded-lg border border-border bg-card p-4 transition-all hover:shadow-[var(--shadow-glow)] hover:-translate-y-0.5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent">
              <MessageSquare className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                Testimonials
              </p>
              <p className="text-xs text-muted-foreground">
                Review and manage
              </p>
            </div>
            <ExternalLink className="ml-auto h-4 w-4 text-muted-foreground" />
          </Link>
        </div>
      </div>
    </div>
  );
}
