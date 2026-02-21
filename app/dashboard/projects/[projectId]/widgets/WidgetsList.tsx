"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Widget, WidgetType } from "@/lib/types";
import { cn, formatRelativeDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { deleteWidget } from "./actions";

const TYPE_CONFIG: Record<
  WidgetType,
  { label: string; color: string; icon: string }
> = {
  wall: {
    label: "Wall",
    color: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    icon: "M3 3h7v7H3V3zm11 0h7v7h-7V3zm0 11h7v7h-7v-7zM3 14h7v7H3v-7z",
  },
  carousel: {
    label: "Carousel",
    color: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    icon: "M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-2M16 3l4 4-4 4M20 7H10",
  },
  card: {
    label: "Card",
    color: "bg-green-500/10 text-green-400 border-green-500/20",
    icon: "M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z",
  },
  badge: {
    label: "Badge",
    color: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  },
  popup: {
    label: "Popup",
    color: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    icon: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z",
  },
};

interface WidgetsListProps {
  widgets: Widget[];
  projectId: string;
}

export function WidgetsList({ widgets, projectId }: WidgetsListProps) {
  const router = useRouter();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (!deleteId) return;
    startTransition(async () => {
      try {
        await deleteWidget(deleteId, projectId);
        setDeleteId(null);
      } catch (err) {
        console.error("Failed to delete widget:", err);
      }
    });
  };

  if (widgets.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="w-6 h-6 text-primary"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18M9 3v18" />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-foreground mb-1">
          No widgets yet
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Create your first widget to embed testimonials on your website.
        </p>
        <Button asChild>
          <Link href={`/dashboard/projects/${projectId}/widgets/new`}>
            Create Widget
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          {widgets.length} widget{widgets.length !== 1 ? "s" : ""}
        </p>
        <Button asChild size="sm">
          <Link href={`/dashboard/projects/${projectId}/widgets/new`}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-4 h-4 mr-1.5"
            >
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Create Widget
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {widgets.map((widget) => {
          const config = TYPE_CONFIG[widget.type];
          return (
            <div
              key={widget.id}
              className="rounded-xl border border-border bg-card p-6 hover:border-primary/30 transition-colors cursor-pointer group"
              onClick={() =>
                router.push(
                  `/dashboard/projects/${projectId}/widgets/${widget.id}`
                )
              }
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4 text-muted-foreground"
                    >
                      <path d={config.icon} />
                    </svg>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn("text-[10px] font-medium", config.color)}
                  >
                    {config.label}
                  </Badge>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeleteId(widget.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                  aria-label="Delete widget"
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
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                    <path d="M10 11v6M14 11v6" />
                  </svg>
                </button>
              </div>

              <h3 className="text-sm font-semibold text-foreground truncate mb-1">
                {widget.name}
              </h3>
              <p className="text-xs text-muted-foreground">
                Created {formatRelativeDate(widget.created_at)}
              </p>

              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border">
                <Link
                  href={`/embed/${widget.id}`}
                  target="_blank"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs text-primary hover:underline"
                >
                  Preview
                </Link>
                <span className="text-border">|</span>
                <Link
                  href={`/dashboard/projects/${projectId}/widgets/${widget.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Edit
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Widget</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this widget? This action cannot be
              undone. Any embeds using this widget will stop working.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
