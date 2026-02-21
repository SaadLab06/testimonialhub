"use client";

import { StatsCards } from "@/components/dashboard/StatsCards";
import { SimpleBarChart } from "@/components/dashboard/SimpleBarChart";
import { RatingDistribution } from "@/components/dashboard/RatingDistribution";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  MessageSquare,
  Star,
  CheckCircle,
  Video,
  BarChart3,
} from "lucide-react";
import { getInitials, truncate, formatRelativeDate } from "@/lib/utils";
import type { TestimonialSource, TestimonialStatus } from "@/lib/types";

interface AnalyticsViewProps {
  stats: {
    totalCount: number;
    countTrend: string;
    avgRating: string;
    approvalRate: number;
    videoCount: number;
  };
  ratingDistribution: { stars: number; count: number; percentage: number }[];
  monthlyCounts: { label: string; value: number }[];
  sourceBreakdown: { source: TestimonialSource; count: number }[];
  statusBreakdown: {
    approved: number;
    pending: number;
    rejected: number;
    archived: number;
  };
  topTags: { tag: string; count: number }[];
  recent: {
    id: string;
    submitter_name: string;
    content: string | null;
    rating: number | null;
    status: TestimonialStatus;
    source: TestimonialSource;
    created_at: string;
  }[];
  isEmpty: boolean;
}

const SOURCE_LABELS: Record<TestimonialSource, string> = {
  form: "Collection Form",
  import_manual: "Manual Import",
  import_csv: "CSV Import",
  import_twitter: "Twitter",
  import_linkedin: "LinkedIn",
  import_google: "Google Reviews",
};

const SOURCE_COLORS: Record<TestimonialSource, string> = {
  form: "var(--chart-1)",
  import_manual: "var(--chart-2)",
  import_csv: "var(--chart-3)",
  import_twitter: "var(--chart-5)",
  import_linkedin: "var(--chart-3)",
  import_google: "var(--chart-4)",
};

const STATUS_COLORS: Record<string, string> = {
  approved: "var(--chart-2)",
  pending: "var(--chart-5)",
  rejected: "var(--chart-4)",
  archived: "var(--muted-foreground)",
};

export function AnalyticsView({
  stats,
  ratingDistribution,
  monthlyCounts,
  sourceBreakdown,
  statusBreakdown,
  topTags,
  recent,
  isEmpty,
}: AnalyticsViewProps) {
  if (isEmpty) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No analytics yet"
        description="Start collecting testimonials to see insights and trends here."
      />
    );
  }

  const statsData = [
    {
      icon: MessageSquare,
      label: "Total Testimonials",
      value: stats.totalCount,
      trend: stats.countTrend,
    },
    {
      icon: Star,
      label: "Average Rating",
      value: stats.avgRating,
    },
    {
      icon: CheckCircle,
      label: "Approval Rate",
      value: `${stats.approvalRate}%`,
    },
    {
      icon: Video,
      label: "Video Testimonials",
      value: stats.videoCount,
    },
  ];

  const statusTotal =
    statusBreakdown.approved +
    statusBreakdown.pending +
    statusBreakdown.rejected +
    statusBreakdown.archived;

  return (
    <div className="space-y-6">
      <StatsCards stats={statsData} />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Rating Distribution
          </h3>
          <RatingDistribution distribution={ratingDistribution} />
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Testimonials Over Time
          </h3>
          <SimpleBarChart data={monthlyCounts} height={180} />
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Source Breakdown
          </h3>
          {sourceBreakdown.length === 0 ? (
            <p className="text-sm text-muted-foreground">No data</p>
          ) : (
            <div className="space-y-3">
              {sourceBreakdown.map(({ source, count }) => {
                const pct = Math.round(
                  (count / stats.totalCount) * 100
                );
                const color = SOURCE_COLORS[source] || "var(--chart-1)";
                return (
                  <div key={source} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-foreground">
                        {SOURCE_LABELS[source] || source}
                      </span>
                      <span className="text-muted-foreground tabular-nums">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: color,
                          minWidth: count > 0 ? 4 : 0,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Status Breakdown
          </h3>
          {statusTotal === 0 ? (
            <p className="text-sm text-muted-foreground">No data</p>
          ) : (
            <div className="space-y-4">
              <div className="flex h-4 w-full overflow-hidden rounded-full">
                {statusBreakdown.approved > 0 && (
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${(statusBreakdown.approved / statusTotal) * 100}%`,
                      backgroundColor: STATUS_COLORS.approved,
                    }}
                  />
                )}
                {statusBreakdown.pending > 0 && (
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${(statusBreakdown.pending / statusTotal) * 100}%`,
                      backgroundColor: STATUS_COLORS.pending,
                    }}
                  />
                )}
                {statusBreakdown.rejected > 0 && (
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${(statusBreakdown.rejected / statusTotal) * 100}%`,
                      backgroundColor: STATUS_COLORS.rejected,
                    }}
                  />
                )}
                {statusBreakdown.archived > 0 && (
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${(statusBreakdown.archived / statusTotal) * 100}%`,
                      backgroundColor: STATUS_COLORS.archived,
                    }}
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    ["approved", "Approved"],
                    ["pending", "Pending"],
                    ["rejected", "Rejected"],
                    ["archived", "Archived"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: STATUS_COLORS[key] }}
                    />
                    <span className="text-sm text-foreground">{label}</span>
                    <span className="ml-auto text-sm text-muted-foreground tabular-nums">
                      {statusBreakdown[key]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Top Tags
          </h3>
          {topTags.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No tags found
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {topTags.map(({ tag, count }) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="bg-[var(--gold-muted)] text-[var(--gold)] border-[var(--gold)]/20"
                >
                  {tag}
                  <span className="ml-1.5 text-xs opacity-70">{count}</span>
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            Recent Activity
          </h3>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No recent testimonials
            </p>
          ) : (
            <div className="space-y-3">
              {recent.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start gap-3 rounded-lg border border-border/50 bg-muted/30 p-3"
                >
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="text-xs bg-accent text-accent-foreground">
                      {getInitials(t.submitter_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground truncate">
                        {t.submitter_name}
                      </span>
                      <StatusDot status={t.status} />
                    </div>
                    {t.content && (
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                        {truncate(t.content, 80)}
                      </p>
                    )}
                    <p className="mt-1 text-[10px] text-muted-foreground/60">
                      {formatRelativeDate(t.created_at)}
                    </p>
                  </div>
                  {t.rating !== null && t.rating !== undefined && (
                    <div className="flex items-center gap-0.5 shrink-0">
                      <span className="text-xs text-[var(--gold)]">
                        &#9733;
                      </span>
                      <span className="text-xs font-medium text-foreground">
                        {t.rating}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: TestimonialStatus }) {
  const color = STATUS_COLORS[status] || "var(--muted-foreground)";
  return (
    <span
      className="inline-block h-2 w-2 rounded-full shrink-0"
      style={{ backgroundColor: color }}
      title={status}
    />
  );
}
