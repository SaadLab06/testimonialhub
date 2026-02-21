import Link from "next/link";
import { Globe, MessageSquare, Layout, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getInitials, formatRelativeDate } from "@/lib/utils";

interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
    website_url: string | null;
    primary_color: string;
    created_at: string;
    testimonials: { count: number }[];
  };
}

export function ProjectCard({ project }: ProjectCardProps) {
  const testimonialCount = project.testimonials?.[0]?.count ?? 0;

  return (
    <Link
      href={`/dashboard/projects/${project.id}`}
      className="group block rounded-xl border border-border bg-card p-6 transition-all hover:shadow-[var(--shadow-glow)] hover:-translate-y-0.5"
    >
      <div className="flex items-start gap-4">
        {/* Logo or initials */}
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
          style={{ backgroundColor: project.primary_color }}
        >
          {project.logo_url ? (
            <img
              src={project.logo_url}
              alt={project.name}
              className="h-12 w-12 rounded-lg object-cover"
            />
          ) : (
            getInitials(project.name)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-foreground group-hover:text-primary transition-colors">
            {project.name}
          </h3>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {project.website_url ? (
              <span className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                {project.website_url.replace(/^https?:\/\//, "")}
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <Globe className="h-3 w-3" />
                {project.slug}.testimonialhub.dev
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <MessageSquare className="h-3.5 w-3.5" />
          {testimonialCount} testimonial{testimonialCount !== 1 ? "s" : ""}
        </span>
        <span className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          {formatRelativeDate(project.created_at)}
        </span>
      </div>

      {/* Plan badge */}
      <div className="mt-3">
        <Badge variant="secondary" className="text-xs">
          /{project.slug}
        </Badge>
      </div>
    </Link>
  );
}
