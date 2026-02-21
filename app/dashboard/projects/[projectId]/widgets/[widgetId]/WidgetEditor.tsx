"use client";

import { useState, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import type {
  Widget,
  WidgetTheme,
  WidgetLayout,
  CardStyle,
  Testimonial,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { updateWidget, deleteWidget } from "../actions";

interface WidgetEditorProps {
  widget: Widget;
  testimonials: Testimonial[];
  projectId: string;
}

export function WidgetEditor({
  widget,
  testimonials,
  projectId,
}: WidgetEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [copied, setCopied] = useState(false);

  // Form state initialized from widget
  const [name, setName] = useState(widget.name);
  const [theme, setTheme] = useState<WidgetTheme>(widget.theme);
  const [layout, setLayout] = useState<WidgetLayout>(widget.layout);
  const [columns, setColumns] = useState(widget.columns);
  const [maxTestimonials, setMaxTestimonials] = useState(
    widget.max_testimonials
  );
  const [showRating, setShowRating] = useState(widget.show_rating);
  const [showDate, setShowDate] = useState(widget.show_date);
  const [showAvatar, setShowAvatar] = useState(widget.show_avatar);
  const [showCompany, setShowCompany] = useState(widget.show_company);
  const [showVideo, setShowVideo] = useState(widget.show_video);
  const [onlyFeatured, setOnlyFeatured] = useState(widget.only_featured);
  const [showBranding, setShowBranding] = useState(widget.show_branding);
  const [filterMinRating, setFilterMinRating] = useState(
    widget.filter_min_rating
  );
  const [filterTags, setFilterTags] = useState(
    widget.filter_tags?.join(", ") ?? ""
  );
  const [customCss, setCustomCss] = useState(widget.custom_css ?? "");
  const [cardStyle, setCardStyle] = useState<CardStyle>(widget.card_style);

  const appUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://yourdomain.com";

  const embedCode = `<div data-testimonial-hub-widget="${widget.id}"></div>\n<script src="${appUrl}/embed.js" async></script>`;

  // Preview widget object
  const previewWidget: Widget = {
    ...widget,
    name: name || widget.name,
    theme,
    layout,
    columns,
    max_testimonials: maxTestimonials,
    show_rating: showRating,
    show_date: showDate,
    show_avatar: showAvatar,
    show_company: showCompany,
    show_video: showVideo,
    card_style: cardStyle,
    custom_css: customCss || null,
    filter_tags: filterTags
      ? filterTags.split(",").map((t) => t.trim()).filter(Boolean)
      : [],
    filter_min_rating: filterMinRating,
    only_featured: onlyFeatured,
    show_branding: showBranding,
  };

  const previewTestimonials = testimonials.slice(0, maxTestimonials || 12);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(embedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: select the text
    }
  }, [embedCode]);

  const handleSave = () => {
    if (!name.trim()) {
      setError("Widget name is required.");
      return;
    }
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      try {
        await updateWidget(widget.id, projectId, {
          name: name.trim(),
          type: widget.type,
          theme,
          layout,
          columns,
          max_testimonials: maxTestimonials,
          show_rating: showRating,
          show_date: showDate,
          show_avatar: showAvatar,
          show_company: showCompany,
          show_video: showVideo,
          card_style: cardStyle,
          custom_css: customCss || null,
          filter_tags: filterTags
            ? filterTags.split(",").map((t) => t.trim()).filter(Boolean)
            : [],
          filter_min_rating: filterMinRating,
          only_featured: onlyFeatured,
          show_branding: showBranding,
        });
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to update widget"
        );
      }
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      try {
        await deleteWidget(widget.id, projectId);
        router.push(`/dashboard/projects/${projectId}/widgets`);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to delete widget"
        );
        setShowDelete(false);
      }
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
      {/* Configuration Panel */}
      <div className="space-y-6">
        {error && (
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg bg-green-500/10 border border-green-500/20 px-4 py-3 text-sm text-green-400">
            Widget updated successfully!
          </div>
        )}

        {/* Embed Code Section */}
        <div className="space-y-2">
          <Label>Embed Code</Label>
          <div className="relative">
            <pre className="font-mono text-sm bg-muted rounded-lg p-4 overflow-x-auto whitespace-pre-wrap break-all text-foreground/80">
              {embedCode}
            </pre>
            <Button
              variant="outline"
              size="sm"
              className="absolute top-2 right-2"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-3.5 h-3.5 mr-1"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Copied
                </>
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-3.5 h-3.5 mr-1"
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                  </svg>
                  Copy
                </>
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Paste this code into your website where you want the widget to
            appear.
          </p>
        </div>

        {/* Name */}
        <div className="space-y-2">
          <Label htmlFor="name">Widget Name</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Homepage Wall of Love"
          />
        </div>

        {/* Theme */}
        <div className="space-y-2">
          <Label>Theme</Label>
          <Select
            value={theme}
            onValueChange={(v) => setTheme(v as WidgetTheme)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dark">Dark</SelectItem>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="auto">Auto (System)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Layout (wall only) */}
        {widget.type === "wall" && (
          <div className="space-y-2">
            <Label>Layout</Label>
            <Select
              value={layout}
              onValueChange={(v) => setLayout(v as WidgetLayout)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="masonry">Masonry</SelectItem>
                <SelectItem value="grid">Grid</SelectItem>
                <SelectItem value="list">List</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Columns */}
        <div className="space-y-2">
          <Label htmlFor="columns">Columns</Label>
          <Input
            id="columns"
            type="number"
            min={1}
            max={4}
            value={columns}
            onChange={(e) =>
              setColumns(
                Math.min(4, Math.max(1, parseInt(e.target.value) || 1))
              )
            }
          />
        </div>

        {/* Max Testimonials */}
        <div className="space-y-2">
          <Label htmlFor="maxTestimonials">Max Testimonials</Label>
          <Input
            id="maxTestimonials"
            type="number"
            min={1}
            max={100}
            value={maxTestimonials}
            onChange={(e) =>
              setMaxTestimonials(
                Math.min(100, Math.max(1, parseInt(e.target.value) || 1))
              )
            }
          />
        </div>

        {/* Toggle switches */}
        <div className="space-y-4">
          <h4 className="text-sm font-medium text-foreground">
            Display Options
          </h4>
          <div className="space-y-3">
            {[
              {
                label: "Show Rating",
                checked: showRating,
                onChange: setShowRating,
              },
              {
                label: "Show Date",
                checked: showDate,
                onChange: setShowDate,
              },
              {
                label: "Show Avatar",
                checked: showAvatar,
                onChange: setShowAvatar,
              },
              {
                label: "Show Company",
                checked: showCompany,
                onChange: setShowCompany,
              },
              {
                label: "Show Video",
                checked: showVideo,
                onChange: setShowVideo,
              },
              {
                label: "Only Featured",
                checked: onlyFeatured,
                onChange: setOnlyFeatured,
              },
              {
                label: "Show Branding",
                checked: showBranding,
                onChange: setShowBranding,
              },
            ].map((toggle) => (
              <div
                key={toggle.label}
                className="flex items-center justify-between"
              >
                <Label className="text-sm font-normal cursor-pointer">
                  {toggle.label}
                </Label>
                <Switch
                  checked={toggle.checked}
                  onCheckedChange={toggle.onChange}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Filter Min Rating */}
        <div className="space-y-2">
          <Label>Minimum Rating</Label>
          <Select
            value={String(filterMinRating)}
            onValueChange={(v) => setFilterMinRating(parseInt(v))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">Any</SelectItem>
              <SelectItem value="3">3+ Stars</SelectItem>
              <SelectItem value="4">4+ Stars</SelectItem>
              <SelectItem value="5">5 Stars Only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter Tags */}
        <div className="space-y-2">
          <Label htmlFor="filterTags">Filter Tags</Label>
          <Input
            id="filterTags"
            value={filterTags}
            onChange={(e) => setFilterTags(e.target.value)}
            placeholder="tag1, tag2, tag3"
          />
          <p className="text-xs text-muted-foreground">
            Comma-separated. Only show testimonials with these tags.
          </p>
        </div>

        {/* Card Style */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-foreground">Card Style</h4>
          <div className="space-y-2">
            <Label htmlFor="borderRadius">Border Radius</Label>
            <Input
              id="borderRadius"
              value={cardStyle.borderRadius}
              onChange={(e) =>
                setCardStyle({ ...cardStyle, borderRadius: e.target.value })
              }
              placeholder="12px"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shadow">Box Shadow</Label>
            <Input
              id="shadow"
              value={cardStyle.shadow}
              onChange={(e) =>
                setCardStyle({ ...cardStyle, shadow: e.target.value })
              }
              placeholder="0 1px 3px rgba(0,0,0,0.1)"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="padding">Padding</Label>
            <Input
              id="padding"
              value={cardStyle.padding}
              onChange={(e) =>
                setCardStyle({ ...cardStyle, padding: e.target.value })
              }
              placeholder="1.25rem"
            />
          </div>
        </div>

        {/* Custom CSS */}
        <div className="space-y-2">
          <Label htmlFor="customCss">Custom CSS (optional)</Label>
          <Textarea
            id="customCss"
            value={customCss}
            onChange={(e) => setCustomCss(e.target.value)}
            placeholder=".th-card { /* your styles */ }"
            className="font-mono text-xs"
            rows={4}
          />
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center gap-3">
            <Button onClick={handleSave} disabled={isPending}>
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                router.push(`/dashboard/projects/${projectId}/widgets`)
              }
              disabled={isPending}
            >
              Back to Widgets
            </Button>
          </div>
          <Button
            variant="outline"
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => setShowDelete(true)}
            disabled={isPending}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Live Preview Panel */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-medium text-foreground">Live Preview</h3>
          <a
            href={`/embed/${widget.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary hover:underline"
          >
            Open Full Preview
          </a>
        </div>
        <div className="rounded-xl border-2 border-dashed border-border bg-background p-6 overflow-auto max-h-[80vh]">
          {previewTestimonials.length > 0 ? (
            <WidgetRenderer
              widget={previewWidget}
              testimonials={previewTestimonials}
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-sm text-muted-foreground">
                No approved testimonials to preview.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={showDelete} onOpenChange={setShowDelete}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Widget</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{widget.name}&quot;? This
              action cannot be undone. Any embeds using this widget will stop
              working.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDelete(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Delete Widget"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
