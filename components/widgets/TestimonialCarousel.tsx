"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Widget, Testimonial } from "@/lib/types";
import { cn, formatDate, getInitials } from "@/lib/utils";
import { StarRating } from "@/components/forms/StarRating";

interface TestimonialCarouselProps {
  widget: Widget;
  testimonials: Testimonial[];
}

export function TestimonialCarousel({
  widget,
  testimonials,
}: TestimonialCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const style = widget.card_style;

  const goToSlide = useCallback(
    (index: number) => {
      setCurrentIndex(
        ((index % testimonials.length) + testimonials.length) %
          testimonials.length
      );
    },
    [testimonials.length]
  );

  const goNext = useCallback(() => {
    goToSlide(currentIndex + 1);
  }, [currentIndex, goToSlide]);

  const goPrev = useCallback(() => {
    goToSlide(currentIndex - 1);
  }, [currentIndex, goToSlide]);

  // Auto-play
  useEffect(() => {
    if (isPaused || testimonials.length <= 1) return;

    intervalRef.current = setInterval(goNext, 5000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPaused, goNext, testimonials.length]);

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
      className="relative w-full"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Slide */}
      <div
        className="border border-border bg-card text-card-foreground overflow-hidden transition-all duration-500 ease-out"
        style={{
          borderRadius: style.borderRadius,
          boxShadow: style.shadow,
          padding: style.padding,
        }}
      >
        <div className="flex flex-col items-center text-center">
          {/* Rating */}
          {widget.show_rating && testimonial.rating && (
            <div className="mb-4">
              <StarRating value={testimonial.rating} size="md" readOnly />
            </div>
          )}

          {/* Quote */}
          {testimonial.content && (
            <blockquote className="font-serif italic text-base md:text-lg leading-relaxed text-foreground/90 mb-6 max-w-2xl">
              &ldquo;{testimonial.content}&rdquo;
            </blockquote>
          )}

          {/* Video */}
          {widget.show_video && testimonial.video_url && (
            <div className="mb-6 rounded-lg overflow-hidden max-w-md w-full">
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
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                    {getInitials(testimonial.submitter_name)}
                  </div>
                )}
              </div>
            )}
            <div className="text-left">
              <p className="text-sm font-semibold text-foreground">
                {testimonial.submitter_name}
              </p>
              {widget.show_company && (
                <p className="text-xs text-muted-foreground">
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
      </div>

      {/* Navigation arrows */}
      {testimonials.length > 1 && (
        <>
          <button
            onClick={goPrev}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 border border-border flex items-center justify-center text-foreground hover:bg-background transition-colors"
            aria-label="Previous testimonial"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            onClick={goNext}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-background/80 border border-border flex items-center justify-center text-foreground hover:bg-background transition-colors"
            aria-label="Next testimonial"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </>
      )}

      {/* Dot indicators */}
      {testimonials.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-4">
          {testimonials.map((_, i) => (
            <button
              key={i}
              onClick={() => goToSlide(i)}
              className={cn(
                "w-2 h-2 rounded-full transition-all duration-300",
                i === currentIndex
                  ? "bg-primary w-6"
                  : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
              )}
              aria-label={`Go to testimonial ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
