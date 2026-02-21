"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { Widget, Testimonial } from "@/lib/types";
import { cn, getInitials, truncate } from "@/lib/utils";
import { StarRating } from "@/components/forms/StarRating";

interface TestimonialPopupProps {
  widget: Widget;
  testimonials: Testimonial[];
}

export function TestimonialPopup({
  widget,
  testimonials,
}: TestimonialPopupProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cycleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const showPopup = useCallback(() => {
    if (isDismissed) return;
    setIsVisible(true);
    // Auto-hide after 8s
    hideTimerRef.current = setTimeout(() => {
      setIsVisible(false);
      // After hiding, show next one after 5s
      cycleTimerRef.current = setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % testimonials.length);
        showPopup();
      }, 5000);
    }, 8000);
  }, [isDismissed, testimonials.length]);

  // Initial show after 3s delay
  useEffect(() => {
    if (testimonials.length === 0 || isDismissed) return;

    const initialTimer = setTimeout(showPopup, 3000);
    return () => {
      clearTimeout(initialTimer);
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (cycleTimerRef.current) clearTimeout(cycleTimerRef.current);
    };
  }, [showPopup, testimonials.length, isDismissed]);

  const handleDismiss = () => {
    setIsDismissed(true);
    setIsVisible(false);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    if (cycleTimerRef.current) clearTimeout(cycleTimerRef.current);
  };

  if (testimonials.length === 0 || isDismissed) return null;

  const testimonial = testimonials[currentIndex];
  const style = widget.card_style;

  return (
    <div
      className={cn(
        "fixed bottom-4 right-4 z-50 w-80 max-w-[calc(100vw-2rem)]",
        "border border-border bg-card text-card-foreground shadow-lg",
        "transition-all duration-500 ease-out",
        isVisible
          ? "translate-y-0 opacity-100"
          : "translate-y-8 opacity-0 pointer-events-none"
      )}
      style={{
        borderRadius: style.borderRadius,
      }}
    >
      {/* Dismiss button */}
      <button
        onClick={handleDismiss}
        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Dismiss"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-3 h-3"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <div className="p-4">
        {/* Rating */}
        {widget.show_rating && testimonial.rating && (
          <div className="mb-2">
            <StarRating value={testimonial.rating} size="sm" readOnly />
          </div>
        )}

        {/* Quote (truncated) */}
        {testimonial.content && (
          <p className="font-serif italic text-sm leading-relaxed text-foreground/90 mb-3">
            &ldquo;{truncate(testimonial.content, 150)}&rdquo;
          </p>
        )}

        {/* Author */}
        <div className="flex items-center gap-2.5">
          {widget.show_avatar && (
            <div className="flex-shrink-0">
              {testimonial.submitter_avatar_url ? (
                <img
                  src={testimonial.submitter_avatar_url}
                  alt={testimonial.submitter_name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                  {getInitials(testimonial.submitter_name)}
                </div>
              )}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold text-foreground truncate">
              {testimonial.submitter_name}
            </p>
            {widget.show_company && (
              <p className="text-[11px] text-muted-foreground truncate">
                {[testimonial.submitter_title, testimonial.submitter_company]
                  .filter(Boolean)
                  .join(" at ")}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
