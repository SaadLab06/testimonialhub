"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
  className?: string;
}

const sizeMap = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8",
};

const gapMap = {
  sm: "gap-0.5",
  md: "gap-1",
  lg: "gap-1.5",
};

function StarIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="currentColor"
      stroke="none"
    >
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

export function StarRating({
  value,
  onChange,
  max = 5,
  size = "md",
  readOnly = false,
  className,
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState(0);

  const displayValue = hoverValue || value;

  function handleClick(starIndex: number) {
    if (readOnly || !onChange) return;
    // Toggle off if clicking the same value
    onChange(starIndex === value ? 0 : starIndex);
  }

  function handleMouseEnter(starIndex: number) {
    if (readOnly) return;
    setHoverValue(starIndex);
  }

  function handleMouseLeave() {
    if (readOnly) return;
    setHoverValue(0);
  }

  return (
    <div
      className={cn("flex items-center", gapMap[size], className)}
      onMouseLeave={handleMouseLeave}
      role={readOnly ? "img" : "radiogroup"}
      aria-label={readOnly ? `${value} out of ${max} stars` : "Rating"}
    >
      {Array.from({ length: max }, (_, i) => {
        const starIndex = i + 1;
        const isFilled = starIndex <= displayValue;
        const isActive = !readOnly && hoverValue === starIndex;

        return (
          <button
            key={i}
            type="button"
            disabled={readOnly}
            onClick={() => handleClick(starIndex)}
            onMouseEnter={() => handleMouseEnter(starIndex)}
            className={cn(
              "relative transition-all duration-150 focus:outline-none",
              !readOnly && "cursor-pointer hover:scale-110",
              readOnly && "cursor-default",
              isActive && "scale-125"
            )}
            aria-label={`${starIndex} star${starIndex > 1 ? "s" : ""}`}
            role={readOnly ? "presentation" : "radio"}
            aria-checked={!readOnly ? starIndex === value : undefined}
          >
            {/* Empty star (background) */}
            <StarIcon
              className={cn(
                sizeMap[size],
                "text-[var(--border)] transition-colors duration-150"
              )}
            />
            {/* Filled star (overlay) */}
            {isFilled && (
              <StarIcon
                className={cn(
                  sizeMap[size],
                  "absolute inset-0 text-[var(--gold,#D4A853)] transition-colors duration-150",
                  isActive && "animate-pulse-once"
                )}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
