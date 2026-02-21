"use client";

import { cn, formatRelativeDate, getInitials, formatDuration } from "@/lib/utils";
import { StarRating } from "@/components/forms/StarRating";
import type { Testimonial } from "@/lib/types";

interface TestimonialWallCardProps {
  testimonial: Testimonial;
  index: number;
}

export function TestimonialWallCard({
  testimonial,
  index,
}: TestimonialWallCardProps) {
  const hasAvatar = !!testimonial.submitter_avatar_url;
  const hasRating = testimonial.rating !== null && testimonial.rating > 0;
  const hasVideo =
    testimonial.type === "video" && !!testimonial.video_url;
  const hasTags = testimonial.tags && testimonial.tags.length > 0;
  const hasSubtitle =
    testimonial.submitter_title || testimonial.submitter_company;

  const subtitleParts: string[] = [];
  if (testimonial.submitter_title) subtitleParts.push(testimonial.submitter_title);
  if (testimonial.submitter_company) subtitleParts.push(testimonial.submitter_company);
  const subtitle = subtitleParts.join(" at ");

  return (
    <div
      className={cn(
        "wall-card-animate break-inside-avoid mb-6 rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 transition-all duration-[var(--duration-standard)] hover:shadow-[var(--shadow-md)]",
        testimonial.is_featured &&
          "border-l-4 border-l-[var(--gold)] shadow-[var(--shadow-glow)]"
      )}
      style={{
        animationDelay: `${index * 100}ms`,
      }}
    >
      {testimonial.is_featured && (
        <div className="mb-3 flex items-center gap-1.5">
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-3.5 w-3.5 text-[var(--gold)]"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
            Featured
          </span>
        </div>
      )}

      {hasRating && (
        <div className="mb-4">
          <StarRating value={testimonial.rating!} readOnly size="sm" />
        </div>
      )}

      {testimonial.content && (
        <blockquote className="mb-4 font-serif text-lg italic leading-relaxed text-[var(--text)]">
          &ldquo;{testimonial.content}&rdquo;
        </blockquote>
      )}

      {hasVideo && (
        <div className="relative mb-4 overflow-hidden rounded-lg">
          <video
            src={testimonial.video_url!}
            poster={testimonial.video_thumbnail_url || undefined}
            controls
            preload="metadata"
            className="w-full rounded-lg"
          />
          {testimonial.video_duration && (
            <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-xs font-mono text-white">
              {formatDuration(testimonial.video_duration)}
            </span>
          )}
        </div>
      )}

      {hasTags && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {testimonial.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-foreground)]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold text-[var(--accent-foreground)] overflow-hidden">
          {hasAvatar ? (
            <img
              src={testimonial.submitter_avatar_url!}
              alt={testimonial.submitter_name}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitials(testimonial.submitter_name)
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--text)]">
            {testimonial.submitter_name}
          </p>
          {hasSubtitle && (
            <p className="truncate text-xs text-[var(--text-secondary)]">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <p className="mt-3 text-xs text-[var(--text-tertiary)]">
        {formatRelativeDate(testimonial.created_at)}
      </p>
    </div>
  );
}
