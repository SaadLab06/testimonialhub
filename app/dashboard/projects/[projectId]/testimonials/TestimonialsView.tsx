"use client";

import { useState, useMemo, useTransition } from "react";
import { useRouter, useParams } from "next/navigation";
import type { Testimonial, TestimonialStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { TestimonialCard } from "@/components/dashboard/TestimonialCard";
import { TestimonialTable } from "@/components/dashboard/TestimonialTable";
import { TestimonialDetail } from "@/components/dashboard/TestimonialDetail";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { LayoutGrid, List, Search, MessageSquare } from "lucide-react";
import {
  approveTestimonial,
  rejectTestimonial,
  deleteTestimonial,
  toggleFeatured,
  updateTestimonialTags,
  bulkUpdateStatus,
  bulkDelete,
} from "./actions";

interface TestimonialsViewProps {
  testimonials: Testimonial[];
  counts: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

type SortOption = "newest" | "oldest" | "highest_rating" | "lowest_rating";
type ViewMode = "grid" | "table";

export function TestimonialsView({
  testimonials: initialTestimonials,
  counts: initialCounts,
}: TestimonialsViewProps) {
  const router = useRouter();
  const params = useParams();
  const projectId = params.projectId as string;
  const [isPending, startTransition] = useTransition();

  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [detailTestimonial, setDetailTestimonial] =
    useState<Testimonial | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const counts = useMemo(() => {
    return {
      total: testimonials.length,
      pending: testimonials.filter((t) => t.status === "pending").length,
      approved: testimonials.filter((t) => t.status === "approved").length,
      rejected: testimonials.filter((t) => t.status === "rejected").length,
    };
  }, [testimonials]);

  function filterAndSort(
    items: Testimonial[],
    tab: string
  ): Testimonial[] {
    let filtered = items;

    // Filter by tab
    if (tab !== "all") {
      filtered = filtered.filter((t) => t.status === tab);
    }

    // Filter by search
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.submitter_name.toLowerCase().includes(q) ||
          (t.content && t.content.toLowerCase().includes(q))
      );
    }

    // Sort
    const sorted = [...filtered];
    switch (sortBy) {
      case "newest":
        sorted.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        break;
      case "oldest":
        sorted.sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        break;
      case "highest_rating":
        sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case "lowest_rating":
        sorted.sort((a, b) => (a.rating || 0) - (b.rating || 0));
        break;
    }

    return sorted;
  }

  function handleStatusChange(id: string, status: TestimonialStatus) {
    // Optimistic update
    setTestimonials((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status } : t))
    );
    if (detailTestimonial?.id === id) {
      setDetailTestimonial((prev) => (prev ? { ...prev, status } : null));
    }

    startTransition(async () => {
      try {
        if (status === "approved") {
          await approveTestimonial(id, projectId);
        } else if (status === "rejected") {
          await rejectTestimonial(id, projectId);
        }
        router.refresh();
      } catch {
        // Revert on error
        setTestimonials(initialTestimonials);
      }
    });
  }

  function handleToggleFeatured(id: string) {
    // Optimistic update
    setTestimonials((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, is_featured: !t.is_featured } : t
      )
    );
    if (detailTestimonial?.id === id) {
      setDetailTestimonial((prev) =>
        prev ? { ...prev, is_featured: !prev.is_featured } : null
      );
    }

    startTransition(async () => {
      try {
        await toggleFeatured(id, projectId);
        router.refresh();
      } catch {
        setTestimonials(initialTestimonials);
      }
    });
  }

  function handleDelete(id: string) {
    // Optimistic update
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    setSelectedIds((prev) => prev.filter((sid) => sid !== id));
    if (detailTestimonial?.id === id) {
      setDetailOpen(false);
      setDetailTestimonial(null);
    }

    startTransition(async () => {
      try {
        await deleteTestimonial(id, projectId);
        router.refresh();
      } catch {
        setTestimonials(initialTestimonials);
      }
    });
  }

  function handleTagsUpdate(id: string, tags: string[]) {
    // Optimistic update
    setTestimonials((prev) =>
      prev.map((t) => (t.id === id ? { ...t, tags } : t))
    );
    if (detailTestimonial?.id === id) {
      setDetailTestimonial((prev) => (prev ? { ...prev, tags } : null));
    }

    startTransition(async () => {
      try {
        await updateTestimonialTags(id, projectId, tags);
        router.refresh();
      } catch {
        setTestimonials(initialTestimonials);
      }
    });
  }

  function handleBulkAction(action: string, ids: string[]) {
    if (action === "approve") {
      // Optimistic
      setTestimonials((prev) =>
        prev.map((t) =>
          ids.includes(t.id) ? { ...t, status: "approved" as const } : t
        )
      );
      setSelectedIds([]);
      startTransition(async () => {
        try {
          await bulkUpdateStatus(ids, projectId, "approved");
          router.refresh();
        } catch {
          setTestimonials(initialTestimonials);
        }
      });
    } else if (action === "reject") {
      setTestimonials((prev) =>
        prev.map((t) =>
          ids.includes(t.id) ? { ...t, status: "rejected" as const } : t
        )
      );
      setSelectedIds([]);
      startTransition(async () => {
        try {
          await bulkUpdateStatus(ids, projectId, "rejected");
          router.refresh();
        } catch {
          setTestimonials(initialTestimonials);
        }
      });
    } else if (action === "delete") {
      setTestimonials((prev) => prev.filter((t) => !ids.includes(t.id)));
      setSelectedIds([]);
      startTransition(async () => {
        try {
          await bulkDelete(ids, projectId);
          router.refresh();
        } catch {
          setTestimonials(initialTestimonials);
        }
      });
    }
  }

  function handleTestimonialClick(testimonial: Testimonial) {
    setDetailTestimonial(testimonial);
    setDetailOpen(true);
  }

  if (testimonials.length === 0 && !search) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No testimonials yet"
        description="Testimonials will appear here once your customers submit them through your collection form."
      />
    );
  }

  return (
    <div className={cn(isPending && "opacity-70 pointer-events-none transition-opacity")}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Testimonials
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {counts.total} testimonial{counts.total !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <TabsList>
            <TabsTrigger value="all">All ({counts.total})</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({counts.pending})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({counts.approved})
            </TabsTrigger>
            <TabsTrigger value="rejected">
              Rejected ({counts.rejected})
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search testimonials..."
                className="pl-9 h-9 w-[200px] text-sm"
              />
            </div>

            <Select
              value={sortBy}
              onValueChange={(v) => setSortBy(v as SortOption)}
            >
              <SelectTrigger className="h-9 w-[150px] text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="oldest">Oldest</SelectItem>
                <SelectItem value="highest_rating">Highest Rating</SelectItem>
                <SelectItem value="lowest_rating">Lowest Rating</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex border border-border rounded-lg overflow-hidden">
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-9 w-9 rounded-none",
                  viewMode === "grid" && "bg-[var(--surface)]"
                )}
                onClick={() => setViewMode("grid")}
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-9 w-9 rounded-none",
                  viewMode === "table" && "bg-[var(--surface)]"
                )}
                onClick={() => setViewMode("table")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {(["all", "pending", "approved", "rejected"] as const).map((tab) => {
          const filtered = filterAndSort(testimonials, tab);

          return (
            <TabsContent key={tab} value={tab} className="mt-4">
              {filtered.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground text-sm">
                    {search
                      ? "No testimonials match your search."
                      : `No ${tab === "all" ? "" : tab + " "}testimonials.`}
                  </p>
                </div>
              ) : viewMode === "grid" ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {filtered.map((testimonial) => (
                    <TestimonialCard
                      key={testimonial.id}
                      testimonial={testimonial}
                      onStatusChange={handleStatusChange}
                      onToggleFeatured={handleToggleFeatured}
                      onDelete={handleDelete}
                      onClick={() => handleTestimonialClick(testimonial)}
                    />
                  ))}
                </div>
              ) : (
                <TestimonialTable
                  testimonials={filtered}
                  selectedIds={selectedIds}
                  onSelectionChange={setSelectedIds}
                  onStatusChange={handleStatusChange}
                  onToggleFeatured={handleToggleFeatured}
                  onDelete={handleDelete}
                  onBulkAction={handleBulkAction}
                  onClick={handleTestimonialClick}
                />
              )}
            </TabsContent>
          );
        })}
      </Tabs>

      {/* Detail Sheet */}
      <TestimonialDetail
        testimonial={detailTestimonial}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onStatusChange={handleStatusChange}
        onToggleFeatured={handleToggleFeatured}
        onTagsUpdate={handleTagsUpdate}
        onDelete={handleDelete}
      />
    </div>
  );
}
