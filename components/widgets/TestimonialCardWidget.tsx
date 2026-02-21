"use client";

import { useState, useEffect, useCallback } from "react";
import type { Widget, Testimonial } from "@/lib/types";
import { cn, formatDate, getInitials } from "@/lib/utils";
import { StarRating } from "@/components/forms/StarRating";

interface TestimonialCardWidgetProps {
  widget: Widget;
  testimonials: Testimonial[];
}

export function TestimonialCardWidget({
  widget,
  testimonials,
}: TestimonialCardWidgetProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const style = widget.card_style;

  const goNext = useCallback(() => {
    if (testimonials.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  }, [testimonials.length]);

  const goPrev = useCallback(() => {
    if (testimonials.length <= 1) return;
    setCurrentIndex(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );
  }, [testimonials.length]);

  // Auto-cycle every 8s
  useEffect(() => {
    if (testimonials.length <= 1) return;
    const interval = setInterval(goNext, 8000);
    return () => clearInterval(interval);
  }, [goNext, testimonials.length]);

  if (testimonials.length === 0) {
    return (
      <p className="text-center text-muted-foreground text-sm py-8">
        No testimonials to display.
      </p>
    );
  }

  const testimonial = testimonials[currentIndex];

  return (
    <div
      className="border border-border bg-card text-card-foreground max-w-lg mx-auto transition-all duration-500"
      style={{
        borderRadius: style.borderRadius,
        boxShadow: style.shadow,
        padding: style.padding,
      }}
    >
      <div className="flex flex-col items-center text-center">
        {/* Large avatar */}
        {widget.show_avatar && (
          <div className="mb-4">
            {testimonial.submitter_avatar_url ? (
              <img
                src={testimonial.submitter_avatar_url}
                alt={testimonial.submitter_name}
                className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/20"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary ring-2 ring-primary/20">
                {getInitials(testimonial.submitter_name)}
              </div>
            )}
          </div>
        )}

        {/* Rating */}
        {widget.show_rating && testimonial.rating && (
          <div className="mb-3">
            <StarRating value={testimonial.rating} size="md" readOnly />
          </div>
        )}

        {/* Prominent quote */}
        {testimonial.content && (
          <blockquote className="font-serif italic text-lg leading-relaxed text-foreground mb-4">
            &ldquo;{testimonial.content}&rdquo;
          </blockquote>
        )}

        {/* Video */}
        {widget.show_video && testimonial.video_url && (
          <div className="mb-4 rounded-lg overflow-hidden w-full">
            <video
              src={testimonial.video_url}
              poster={testimonial.video_thumbnail_url ?? undefined}
              controls
              className="w-full"
              preload="metadata"
            />
          </div>
        )}

        {/* Name + company */}
        <p className="text-sm font-semibold text-foreground">
          {testimonial.submitter_name}
        </p>
        {widget.show_company && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {[testimonial.submitter_title, testimonial.submitter_company]
              .filter(Boolean)
              .join(" at ")}
          </p>
        )}

        {/* Date */}
        {widget.show_date && (
          <p className="mt-2 text-xs text-muted-foreground">
            {formatDate(testimonial.created_at)}
          </p>
        )}

        {/* Navigation for multiple */}
        {testimonials.length > 1 && (
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={goPrev}
              className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
              aria-label="Previous"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <span className="text-xs text-muted-foreground tabular-nums">
              {currentIndex + 1} / {testimonials.length}
            </span>
            <button
              onClick={goNext}
              className="w-7 h-7 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
              aria-label="Next"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-3.5 h-3.5"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
