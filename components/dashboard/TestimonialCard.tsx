"use client";

import { useState } from "react";
import type { Testimonial, TestimonialStatus } from "@/lib/types";
import { cn, formatRelativeDate, getInitials, truncate, formatDuration } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StarRating } from "@/components/forms/StarRating";
import {
  MoreVertical,
  CheckCircle2,
  XCircle,
  Star,
  Trash2,
  Play,
} from "lucide-react";

interface TestimonialCardProps {
  testimonial: Testimonial;
  onStatusChange: (id: string, status: TestimonialStatus) => void;
  onToggleFeatured: (id: string) => void;
  onDelete: (id: string) => void;
  onClick: () => void;
}

const statusConfig: Record<
  TestimonialStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  approved: {
    label: "Approved",
    className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  archived: {
    label: "Archived",
    className: "bg-gray-500/10 text-gray-500 border-gray-500/20",
  },
};

const sourceLabels: Record<string, string> = {
  form: "Form",
  import_twitter: "Twitter",
  import_linkedin: "LinkedIn",
  import_google: "Google",
  import_manual: "Manual",
  import_csv: "CSV Import",
};

export function TestimonialCard({
  testimonial,
  onStatusChange,
  onToggleFeatured,
  onDelete,
  onClick,
}: TestimonialCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const status = statusConfig[testimonial.status];

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5 transition-all duration-150 cursor-pointer",
        "hover:shadow-[var(--shadow-glow)]"
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar className="h-10 w-10 shrink-0">
            {testimonial.submitter_avatar_url && (
              <AvatarImage
                src={testimonial.submitter_avatar_url}
                alt={testimonial.submitter_name}
              />
            )}
            <AvatarFallback className="bg-[var(--surface)] text-xs">
              {getInitials(testimonial.submitter_name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-medium text-foreground text-sm truncate">
              {testimonial.submitter_name}
            </p>
            {(testimonial.submitter_title || testimonial.submitter_company) && (
              <p className="text-xs text-muted-foreground truncate">
                {[testimonial.submitter_title, testimonial.submitter_company]
                  .filter(Boolean)
                  .join(" at ")}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFeatured(testimonial.id);
            }}
            className="transition-all duration-150 hover:scale-110"
            aria-label={testimonial.is_featured ? "Unfeature" : "Feature"}
          >
            <Star
              className={cn(
                "h-4 w-4",
                testimonial.is_featured
                  ? "fill-[var(--gold)] text-[var(--gold)]"
                  : "text-muted-foreground"
              )}
            />
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
              {testimonial.status !== "approved" && (
                <DropdownMenuItem
                  onClick={() => onStatusChange(testimonial.id, "approved")}
                >
                  <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" />
                  Approve
                </DropdownMenuItem>
              )}
              {testimonial.status !== "rejected" && (
                <DropdownMenuItem
                  onClick={() => onStatusChange(testimonial.id, "rejected")}
                >
                  <XCircle className="h-4 w-4 mr-2 text-red-500" />
                  Reject
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => onToggleFeatured(testimonial.id)}
              >
                <Star className="h-4 w-4 mr-2 text-[var(--gold)]" />
                {testimonial.is_featured ? "Unfeature" : "Feature"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {confirmDelete ? (
                <DropdownMenuItem
                  className="text-red-500 focus:text-red-500"
                  onClick={() => {
                    onDelete(testimonial.id);
                    setConfirmDelete(false);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Confirm Delete
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  className="text-red-500 focus:text-red-500"
                  onClick={(e) => {
                    e.preventDefault();
                    setConfirmDelete(true);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {testimonial.rating !== null && testimonial.rating > 0 && (
        <div className="mt-3">
          <StarRating value={testimonial.rating} readOnly size="sm" />
        </div>
      )}

      {testimonial.type === "video" && testimonial.video_thumbnail_url ? (
        <div className="mt-3 relative rounded-lg overflow-hidden">
          <img
            src={testimonial.video_thumbnail_url}
            alt="Video thumbnail"
            className="w-full h-32 object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center">
              <Play className="h-5 w-5 text-black ml-0.5" />
            </div>
          </div>
          {testimonial.video_duration !== null && (
            <Badge
              variant="secondary"
              className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] border-0"
            >
              {formatDuration(testimonial.video_duration)}
            </Badge>
          )}
        </div>
      ) : testimonial.content ? (
        <p className="mt-3 text-sm font-serif italic text-muted-foreground leading-relaxed">
          &ldquo;{truncate(testimonial.content, 150)}&rdquo;
        </p>
      ) : null}

      <div className="mt-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className={cn("text-[10px]", status.className)}>
            {status.label}
          </Badge>
          {testimonial.tags.slice(0, 2).map((tag) => (
            <Badge
              key={tag}
              variant="outline"
              className="text-[10px] border-border text-muted-foreground"
            >
              {tag}
            </Badge>
          ))}
          {testimonial.tags.length > 2 && (
            <span className="text-[10px] text-muted-foreground">
              +{testimonial.tags.length - 2}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{sourceLabels[testimonial.source] || testimonial.source}</span>
        <span>{formatRelativeDate(testimonial.created_at)}</span>
      </div>
    </div>
  );
}
