"use client";

import { useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { TestimonialWallCard } from "@/components/public/TestimonialWallCard";
import type { Project, Testimonial } from "@/lib/types";

type FilterType = "all" | "text" | "video";

const ITEMS_PER_PAGE = 12;

interface WallOfLoveProps {
  project: Project;
  testimonials: Testimonial[];
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function WallOfLove({ project, testimonials }: WallOfLoveProps) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [filter, setFilter] = useState<FilterType>("all");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const counts = useMemo(() => {
    const text = testimonials.filter(
      (t) => t.type === "text" || t.type === "imported"
    ).length;
    const video = testimonials.filter((t) => t.type === "video").length;
    return { all: testimonials.length, text, video };
  }, [testimonials]);

  const filtered = useMemo(() => {
    if (filter === "text")
      return testimonials.filter(
        (t) => t.type === "text" || t.type === "imported"
      );
    if (filter === "video")
      return testimonials.filter((t) => t.type === "video");
    return testimonials;
  }, [testimonials, filter]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  function handleLoadMore() {
    setVisibleCount((prev) => prev + ITEMS_PER_PAGE);
  }

  function handleFilterChange(newFilter: FilterType) {
    setFilter(newFilter);
    setVisibleCount(ITEMS_PER_PAGE);
  }

  const filterOptions: { value: FilterType; label: string; count: number }[] = [
    { value: "all", label: "All", count: counts.all },
    { value: "text", label: "Text", count: counts.text },
    { value: "video", label: "Video", count: counts.video },
  ];

  return (
    <div
      data-theme={theme}
      className="min-h-screen bg-[var(--background)] transition-colors duration-[var(--duration-standard)]"
    >
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .wall-card-animate {
          opacity: 0;
          animation: fadeInUp 0.5s var(--ease-out-expo, cubic-bezier(0.16, 1, 0.3, 1)) forwards;
        }
      `}</style>

      <button
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        className="fixed right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--text-secondary)] shadow-[var(--shadow-sm)] transition-all duration-[var(--duration-standard)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
        aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      >
        {theme === "light" ? (
          <MoonIcon className="h-4.5 w-4.5" />
        ) : (
          <SunIcon className="h-4.5 w-4.5" />
        )}
      </button>

      <div className="mx-auto max-w-6xl px-4 py-12">
        <header className="mb-12 text-center">
          {project.logo_url && (
            <img
              src={project.logo_url}
              alt={project.name}
              className="mx-auto mb-5 h-14 w-auto object-contain"
            />
          )}
          <h1 className="text-3xl font-bold text-[var(--text)] sm:text-4xl">
            {project.name}
          </h1>
          <p className="mt-3 text-lg text-[var(--text-secondary)]">
            What our customers are saying
          </p>
        </header>

        {testimonials.length === 0 ? (
          <div className="py-20 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                className="h-8 w-8 text-[var(--accent-foreground)]"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-[var(--text)]">
              No testimonials yet
            </h2>
            <p className="mt-2 text-[var(--text-secondary)]">
              Be the first to share your experience!
            </p>
            <a
              href={`/collect/${project.slug}`}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[var(--gold)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--gold-hover)]"
            >
              Share Your Experience
            </a>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleFilterChange(option.value)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-[var(--duration-micro)]",
                    filter === option.value
                      ? "bg-[var(--gold)] text-[var(--primary-foreground)] shadow-[var(--shadow-glow)]"
                      : "bg-[var(--surface-raised)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                  )}
                >
                  {option.label}
                  <span
                    className={cn(
                      "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold",
                      filter === option.value
                        ? "bg-[var(--primary-foreground)]/20 text-[var(--primary-foreground)]"
                        : "bg-[var(--border)] text-[var(--text-tertiary)]"
                    )}
                  >
                    {option.count}
                  </span>
                </button>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-lg text-[var(--text-secondary)]">
                  No {filter} testimonials found.
                </p>
              </div>
            ) : (
              <>
                <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
                  {visible.map((testimonial, i) => (
                    <TestimonialWallCard
                      key={testimonial.id}
                      testimonial={testimonial}
                      index={i}
                    />
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-10 flex justify-center">
                    <button
                      onClick={handleLoadMore}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-6 py-3 text-sm font-semibold text-[var(--text)] shadow-[var(--shadow-sm)] transition-all duration-[var(--duration-standard)] hover:border-[var(--gold)] hover:shadow-[var(--shadow-glow)]"
                    >
                      Load More
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        <footer className="mt-16 flex flex-col items-center gap-4 border-t border-[var(--border)] pt-8 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-1.5 text-sm text-[var(--text-tertiary)]">
            <span>Powered by</span>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold tracking-tight text-lg hover:opacity-80 transition-opacity"
            >
              <span className="text-[var(--text)]">Testimonial</span>
              <span className="font-serif italic text-[var(--gold)]">Hub</span>
            </a>
          </div>
          <a
            href={`/collect/${project.slug}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-all duration-[var(--duration-micro)] hover:border-[var(--gold)] hover:text-[var(--gold)]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            Want to share your experience?
          </a>
        </footer>
      </div>
    </div>
  );
}
