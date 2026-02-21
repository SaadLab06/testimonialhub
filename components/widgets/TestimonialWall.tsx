"use client";

import type { Widget, Testimonial } from "@/lib/types";
import { cn, formatDate, getInitials } from "@/lib/utils";
import { StarRating } from "@/components/forms/StarRating";

interface TestimonialWallProps {
  widget: Widget;
  testimonials: Testimonial[];
}

function WallCard({
  testimonial,
  widget,
}: {
  testimonial: Testimonial;
  widget: Widget;
}) {
  const style = widget.card_style;

  return (
    <div
      className={cn(
        "break-inside-avoid mb-4 border border-border bg-card text-card-foreground",
        "transition-shadow duration-200 hover:shadow-md"
      )}
      style={{
        borderRadius: style.borderRadius,
        boxShadow: style.shadow,
        padding: style.padding,
      }}
    >
      {/* Rating */}
      {widget.show_rating && testimonial.rating && (
        <div className="mb-3">
          <StarRating value={testimonial.rating} size="sm" readOnly />
        </div>
      )}

      {/* Quote */}
      {testimonial.content && (
        <blockquote className="font-serif italic text-sm leading-relaxed text-foreground/90 mb-4">
          &ldquo;{testimonial.content}&rdquo;
        </blockquote>
      )}

      {/* Video */}
      {widget.show_video && testimonial.video_url && (
        <div className="mb-4 rounded-lg overflow-hidden">
          <video
            src={testimonial.video_url}
            poster={testimonial.video_thumbnail_url ?? undefined}
            controls
            className="w-full"
            preload="metadata"
          />
        </div>
      )}

      {/* Author */}
      <div className="flex items-center gap-3">
        {widget.show_avatar && (
          <div className="flex-shrink-0">
            {testimonial.submitter_avatar_url ? (
              <img
                src={testimonial.submitter_avatar_url}
                alt={testimonial.submitter_name}
                className="w-9 h-9 rounded-full object-cover"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                {getInitials(testimonial.submitter_name)}
              </div>
            )}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {testimonial.submitter_name}
          </p>
          {widget.show_company && (
            <p className="text-xs text-muted-foreground truncate">
              {[testimonial.submitter_title, testimonial.submitter_company]
                .filter(Boolean)
                .join(" at ")}
            </p>
          )}
        </div>
      </div>

      {/* Date */}
      {widget.show_date && (
        <p className="mt-3 text-xs text-muted-foreground">
          {formatDate(testimonial.created_at)}
        </p>
      )}
    </div>
  );
}

export function TestimonialWall({
  widget,
  testimonials,
}: TestimonialWallProps) {
  if (testimonials.length === 0) {
    return (
      <p className="text-center text-muted-foreground text-sm py-8">
        No testimonials to display.
      </p>
    );
  }

  const columnCount = widget.columns || 3;

  if (widget.layout === "list") {
    return (
      <div className="flex flex-col gap-4 max-w-2xl mx-auto">
        {testimonials.map((t) => (
          <WallCard key={t.id} testimonial={t} widget={widget} />
        ))}
      </div>
    );
  }

  if (widget.layout === "grid") {
    return (
      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
        }}
      >
        {testimonials.map((t) => (
          <WallCard key={t.id} testimonial={t} widget={widget} />
        ))}
      </div>
    );
  }

  // Masonry layout using CSS columns
  return (
    <div
      className="gap-4"
      style={{
        columnCount,
        columnGap: "1rem",
      }}
    >
      {testimonials.map((t) => (
        <WallCard key={t.id} testimonial={t} widget={widget} />
      ))}
    </div>
  );
}
