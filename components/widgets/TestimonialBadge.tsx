"use client";

import type { Widget, Testimonial } from "@/lib/types";

interface TestimonialBadgeProps {
  widget: Widget;
  testimonials: Testimonial[];
}

export function TestimonialBadge({
  widget,
  testimonials,
}: TestimonialBadgeProps) {
  const ratingsOnly = testimonials.filter((t) => t.rating !== null);
  const totalReviews = ratingsOnly.length;
  const averageRating =
    totalReviews > 0
      ? ratingsOnly.reduce((sum, t) => sum + (t.rating ?? 0), 0) / totalReviews
      : 0;

  const roundedAvg = Math.round(averageRating * 10) / 10;
  const fullStars = Math.round(averageRating);

  if (totalReviews === 0) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground">
        No reviews yet
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 shadow-sm"
      style={{
        borderRadius: widget.card_style.borderRadius || "9999px",
      }}
    >
      {/* Stars */}
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            fill={i < fullStars ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={i < fullStars ? 0 : 1.5}
            className={`w-4 h-4 ${
              i < fullStars ? "text-[#D4A853]" : "text-muted-foreground/30"
            }`}
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        ))}
      </div>

      {/* Rating text */}
      <span className="text-sm font-semibold text-foreground">
        {roundedAvg}
        <span className="text-muted-foreground font-normal">/5</span>
      </span>

      {/* Separator */}
      <span className="text-border">|</span>

      {/* Review count */}
      <span className="text-sm text-muted-foreground">
        from{" "}
        <span className="font-medium text-foreground">{totalReviews}</span>{" "}
        {totalReviews === 1 ? "review" : "reviews"}
      </span>
    </div>
  );
}
