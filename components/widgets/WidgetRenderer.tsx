"use client";

import type { Widget, Testimonial } from "@/lib/types";
import { TestimonialWall } from "./TestimonialWall";
import { TestimonialCarousel } from "./TestimonialCarousel";
import { TestimonialCardWidget } from "./TestimonialCardWidget";
import { TestimonialBadge } from "./TestimonialBadge";
import { TestimonialPopup } from "./TestimonialPopup";

interface WidgetRendererProps {
  widget: Widget;
  testimonials: Testimonial[];
}

export function WidgetRenderer({ widget, testimonials }: WidgetRendererProps) {
  const renderWidget = () => {
    switch (widget.type) {
      case "wall":
        return <TestimonialWall widget={widget} testimonials={testimonials} />;
      case "carousel":
        return (
          <TestimonialCarousel widget={widget} testimonials={testimonials} />
        );
      case "card":
        return (
          <TestimonialCardWidget widget={widget} testimonials={testimonials} />
        );
      case "badge":
        return (
          <TestimonialBadge widget={widget} testimonials={testimonials} />
        );
      case "popup":
        return (
          <TestimonialPopup widget={widget} testimonials={testimonials} />
        );
      default:
        return (
          <p className="text-muted-foreground text-sm">
            Unknown widget type.
          </p>
        );
    }
  };

  return (
    <div
      data-theme={widget.theme === "auto" ? undefined : widget.theme}
      className="w-full"
    >
      {widget.custom_css && <style>{widget.custom_css}</style>}
      {renderWidget()}
      {widget.show_branding && (
        <div className="mt-4 text-center">
          <a
            href="https://testimonialhub.dev"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-3 h-3"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            Powered by TestimonialHub
          </a>
        </div>
      )}
    </div>
  );
}
