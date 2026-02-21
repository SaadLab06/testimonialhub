"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type {
  Widget,
  WidgetType,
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
import { WidgetRenderer } from "@/components/widgets/WidgetRenderer";
import { createWidget } from "../actions";

const WIDGET_TYPES: {
  type: WidgetType;
  name: string;
  description: string;
  icon: string;
}[] = [
  {
    type: "wall",
    name: "Wall of Love",
    description: "Masonry/grid layout showing multiple testimonials",
    icon: "M3 3h7v7H3V3zm11 0h7v7h-7V3zm0 11h7v7h-7v-7zM3 14h7v7H3v-7z",
  },
  {
    type: "carousel",
    name: "Carousel",
    description: "Auto-rotating slider with arrows and dots",
    icon: "M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2v-2M16 3l4 4-4 4M20 7H10",
  },
  {
    type: "card",
    name: "Featured Card",
    description: "Single highlighted testimonial with large layout",
    icon: "M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z",
  },
  {
    type: "badge",
    name: "Rating Badge",
    description: "Compact inline badge with average rating",
    icon: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  },
  {
    type: "popup",
    name: "Popup",
    description: "Bottom-right popup that auto-cycles testimonials",
    icon: "M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2v10z",
  },
];

const DEFAULT_CARD_STYLE: CardStyle = {
  borderRadius: "12px",
  shadow: "0 1px 3px rgba(0,0,0,0.1)",
  padding: "1.25rem",
};

interface WidgetFormProps {
  projectId: string;
  testimonials: Testimonial[];
}

export function WidgetForm({ projectId, testimonials }: WidgetFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [widgetType, setWidgetType] = useState<WidgetType>("wall");
  const [name, setName] = useState("");
  const [theme, setTheme] = useState<WidgetTheme>("dark");
  const [layout, setLayout] = useState<WidgetLayout>("masonry");
  const [columns, setColumns] = useState(3);
  const [maxTestimonials, setMaxTestimonials] = useState(12);
  const [showRating, setShowRating] = useState(true);
  const [showDate, setShowDate] = useState(true);
  const [showAvatar, setShowAvatar] = useState(true);
  const [showCompany, setShowCompany] = useState(true);
  const [showVideo, setShowVideo] = useState(true);
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [showBranding, setShowBranding] = useState(true);
  const [filterMinRating, setFilterMinRating] = useState(0);
  const [filterTags, setFilterTags] = useState("");
  const [customCss, setCustomCss] = useState("");
  const [cardStyle, setCardStyle] = useState<CardStyle>(DEFAULT_CARD_STYLE);

  // Preview widget object
  const previewWidget: Widget = {
    id: "preview",
    project_id: projectId,
    name: name || "Preview Widget",
    type: widgetType,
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
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const previewTestimonials = testimonials.slice(0, maxTestimonials || 12);

  const handleSave = () => {
    if (!name.trim()) {
      setError("Widget name is required.");
      return;
    }
    setError(null);

    startTransition(async () => {
      try {
        const widget = await createWidget(projectId, {
          name: name.trim(),
          type: widgetType,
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
        router.push(
          `/dashboard/projects/${projectId}/widgets/${widget.id}`
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create widget");
      }
    });
  };

  return (
    <div>
      {/* Step 1: Type Selection */}
      {step === 1 && (
        <div>
          <h3 className="text-sm font-medium text-foreground mb-4">
            Choose Widget Type
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WIDGET_TYPES.map((wt) => (
              <button
                key={wt.type}
                type="button"
                onClick={() => setWidgetType(wt.type)}
                className={cn(
                  "rounded-xl border p-5 text-left transition-all",
                  widgetType === wt.type
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border bg-card hover:border-primary/30"
                )}
              >
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-3">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={cn(
                      "w-5 h-5",
                      widgetType === wt.type
                        ? "text-primary"
                        : "text-muted-foreground"
                    )}
                  >
                    <path d={wt.icon} />
                  </svg>
                </div>
                <h4 className="text-sm font-semibold text-foreground mb-0.5">
                  {wt.name}
                </h4>
                <p className="text-xs text-muted-foreground">
                  {wt.description}
                </p>
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={() => setStep(2)}>
              Continue
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="w-4 h-4 ml-1.5"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Configuration + Preview */}
      {step === 2 && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Configuration Panel */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-2">
              <button
                onClick={() => setStep(1)}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="w-4 h-4 inline mr-1"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                Back
              </button>
            </div>

            {error && (
              <div className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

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
            {widgetType === "wall" && (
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
                  setColumns(Math.min(4, Math.max(1, parseInt(e.target.value) || 1)))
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
                  { label: "Show Rating", checked: showRating, onChange: setShowRating },
                  { label: "Show Date", checked: showDate, onChange: setShowDate },
                  { label: "Show Avatar", checked: showAvatar, onChange: setShowAvatar },
                  { label: "Show Company", checked: showCompany, onChange: setShowCompany },
                  { label: "Show Video", checked: showVideo, onChange: setShowVideo },
                  { label: "Only Featured", checked: onlyFeatured, onChange: setOnlyFeatured },
                  { label: "Show Branding", checked: showBranding, onChange: setShowBranding },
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
              <h4 className="text-sm font-medium text-foreground">
                Card Style
              </h4>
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

            {/* Save */}
            <div className="flex items-center gap-3 pt-4 border-t border-border">
              <Button onClick={handleSave} disabled={isPending}>
                {isPending ? "Creating..." : "Create Widget"}
              </Button>
              <Button
                variant="outline"
                onClick={() => router.back()}
                disabled={isPending}
              >
                Cancel
              </Button>
            </div>
          </div>

          {/* Live Preview Panel */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">
              Live Preview
            </h3>
            <div className="rounded-xl border-2 border-dashed border-border bg-background p-6 overflow-auto max-h-[80vh]">
              {previewTestimonials.length > 0 ? (
                <WidgetRenderer
                  widget={previewWidget}
                  testimonials={previewTestimonials}
                />
              ) : (
                <div className="text-center py-12">
                  <p className="text-sm text-muted-foreground">
                    No approved testimonials to preview. The widget will display
                    testimonials once you have approved some.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
