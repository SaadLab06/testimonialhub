"use client";

import { useState, type KeyboardEvent } from "react";
import type { Testimonial, TestimonialStatus } from "@/lib/types";
import { cn, formatDate, formatRelativeDate, getInitials } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { StarRating } from "@/components/forms/StarRating";
import {
  CheckCircle2,
  XCircle,
  Trash2,
  X,
  Plus,
  ExternalLink,
  Mail,
  Building2,
  Calendar,
  Globe,
  Brain,
} from "lucide-react";

interface TestimonialDetailProps {
  testimonial: Testimonial | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (id: string, status: TestimonialStatus) => void;
  onToggleFeatured: (id: string) => void;
  onTagsUpdate: (id: string, tags: string[]) => void;
  onDelete: (id: string) => void;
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

const sentimentConfig: Record<string, { label: string; className: string }> = {
  positive: {
    label: "Positive",
    className: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
  neutral: {
    label: "Neutral",
    className: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
  negative: {
    label: "Negative",
    className: "bg-red-500/10 text-red-500 border-red-500/20",
  },
};

const sourceLabels: Record<string, string> = {
  form: "Form Submission",
  import_twitter: "Twitter Import",
  import_linkedin: "LinkedIn Import",
  import_google: "Google Import",
  import_manual: "Manual Import",
  import_csv: "CSV Import",
};

export function TestimonialDetail({
  testimonial,
  open,
  onOpenChange,
  onStatusChange,
  onToggleFeatured,
  onTagsUpdate,
  onDelete,
}: TestimonialDetailProps) {
  const [newTag, setNewTag] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!testimonial) return null;

  const status = statusConfig[testimonial.status];

  function handleAddTag() {
    if (!testimonial || !newTag.trim()) return;
    const tag = newTag.trim().toLowerCase();
    if (!testimonial.tags.includes(tag)) {
      onTagsUpdate(testimonial.id, [...testimonial.tags, tag]);
    }
    setNewTag("");
  }

  function handleRemoveTag(tag: string) {
    if (!testimonial) return;
    onTagsUpdate(
      testimonial.id,
      testimonial.tags.filter((t) => t !== tag)
    );
  }

  function handleTagKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddTag();
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle>Testimonial Details</SheetTitle>
          <SheetDescription className="sr-only">
            View and manage testimonial details
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 pb-6 space-y-6">
          {/* Submitter Info */}
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              {testimonial.submitter_avatar_url && (
                <AvatarImage
                  src={testimonial.submitter_avatar_url}
                  alt={testimonial.submitter_name}
                />
              )}
              <AvatarFallback className="bg-[var(--surface)]">
                {getInitials(testimonial.submitter_name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-foreground">
                {testimonial.submitter_name}
              </p>
              {(testimonial.submitter_title ||
                testimonial.submitter_company) && (
                <p className="text-sm text-muted-foreground">
                  {[testimonial.submitter_title, testimonial.submitter_company]
                    .filter(Boolean)
                    .join(" at ")}
                </p>
              )}
            </div>
          </div>

          {/* Contact details */}
          <div className="space-y-2">
            {testimonial.submitter_email && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                <span>{testimonial.submitter_email}</span>
              </div>
            )}
            {testimonial.submitter_company && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Building2 className="h-3.5 w-3.5" />
                <span>{testimonial.submitter_company}</span>
              </div>
            )}
            {testimonial.submitter_social_url && (
              <div className="flex items-center gap-2 text-sm">
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                <a
                  href={testimonial.submitter_social_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--gold)] hover:underline truncate"
                >
                  {testimonial.submitter_social_url}
                </a>
              </div>
            )}
          </div>

          <Separator />

          {/* Rating */}
          {testimonial.rating !== null && testimonial.rating > 0 && (
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Rating
              </label>
              <div className="mt-1">
                <StarRating value={testimonial.rating} readOnly size="md" />
              </div>
            </div>
          )}

          {/* Content */}
          {testimonial.type === "video" && testimonial.video_url ? (
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Video
              </label>
              <div className="mt-2 rounded-lg overflow-hidden">
                <video
                  src={testimonial.video_url}
                  controls
                  poster={testimonial.video_thumbnail_url || undefined}
                  className="w-full rounded-lg"
                />
              </div>
            </div>
          ) : testimonial.content ? (
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Testimonial
              </label>
              <p className="mt-2 text-sm font-serif italic text-foreground leading-relaxed">
                &ldquo;{testimonial.content}&rdquo;
              </p>
            </div>
          ) : null}

          <Separator />

          {/* Status */}
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Status
            </label>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant="outline" className={cn("text-xs", status.className)}>
                {status.label}
              </Badge>
              <div className="flex gap-1.5 ml-auto">
                {testimonial.status !== "approved" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                    onClick={() =>
                      onStatusChange(testimonial.id, "approved")
                    }
                  >
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Approve
                  </Button>
                )}
                {testimonial.status !== "rejected" && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs border-red-500/30 text-red-500 hover:bg-red-500/10"
                    onClick={() =>
                      onStatusChange(testimonial.id, "rejected")
                    }
                  >
                    <XCircle className="h-3 w-3 mr-1" />
                    Reject
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Featured Toggle */}
          <div className="flex items-center justify-between">
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Featured
              </label>
              <p className="text-xs text-muted-foreground mt-0.5">
                Show in featured widgets
              </p>
            </div>
            <Switch
              checked={testimonial.is_featured}
              onCheckedChange={() => onToggleFeatured(testimonial.id)}
            />
          </div>

          <Separator />

          {/* Tags */}
          <div>
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Tags
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {testimonial.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="outline"
                  className="text-xs border-border text-muted-foreground pr-1"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-1 hover:text-foreground transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Add a tag..."
                className="h-8 text-xs"
              />
              <Button
                size="sm"
                variant="outline"
                className="h-8 shrink-0"
                onClick={handleAddTag}
                disabled={!newTag.trim()}
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <Separator />

          {/* AI Sentiment */}
          {testimonial.ai_sentiment && (
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Brain className="h-3.5 w-3.5" />
                AI Sentiment
              </label>
              <div className="mt-2">
                <Badge
                  variant="outline"
                  className={cn(
                    "text-xs",
                    sentimentConfig[testimonial.ai_sentiment]?.className
                  )}
                >
                  {sentimentConfig[testimonial.ai_sentiment]?.label}
                </Badge>
                {testimonial.ai_summary && (
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {testimonial.ai_summary}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Source Info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Globe className="h-3.5 w-3.5" />
              <span>
                {sourceLabels[testimonial.source] || testimonial.source}
              </span>
            </div>
            {testimonial.source_url && (
              <div className="flex items-center gap-2 text-sm">
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                <a
                  href={testimonial.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--gold)] hover:underline text-xs truncate"
                >
                  {testimonial.source_url}
                </a>
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>
                {formatDate(testimonial.created_at)} ({formatRelativeDate(testimonial.created_at)})
              </span>
            </div>
          </div>

          <Separator />

          {/* Delete */}
          <div>
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="destructive"
                  className="text-xs"
                  onClick={() => {
                    onDelete(testimonial.id);
                    setConfirmDelete(false);
                    onOpenChange(false);
                  }}
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  Confirm Delete
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="text-xs border-red-500/30 text-red-500 hover:bg-red-500/10"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="h-3 w-3 mr-1" />
                Delete Testimonial
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
