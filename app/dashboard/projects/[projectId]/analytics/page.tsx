import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import type { Testimonial, TestimonialSource, TestimonialStatus } from "@/lib/types";
import { AnalyticsView } from "./AnalyticsView";

function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function getMonthLabel(key: string): string {
  const [year, month] = key.split("-");
  const date = new Date(Number(year), Number(month) - 1);
  return date.toLocaleDateString("en-US", { month: "short" });
}

export default async function AnalyticsPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: project } = await supabase
    .from("projects")
    .select("id, name")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .single();

  if (!project) notFound();

  const { data: testimonials } = await supabase
    .from("testimonials")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false });

  const all: Testimonial[] = (testimonials as Testimonial[]) || [];

  const now = new Date();
  const thisMonthKey = getMonthKey(now);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = getMonthKey(lastMonth);

  const totalCount = all.length;
  const thisMonthCount = all.filter(
    (t) => getMonthKey(new Date(t.created_at)) === thisMonthKey
  ).length;
  const lastMonthCount = all.filter(
    (t) => getMonthKey(new Date(t.created_at)) === lastMonthKey
  ).length;

  let countTrend = "";
  if (lastMonthCount > 0) {
    const diff = thisMonthCount - lastMonthCount;
    const pct = Math.round((diff / lastMonthCount) * 100);
    countTrend =
      diff >= 0 ? `+${pct}% from last month` : `${pct}% from last month`;
  } else if (thisMonthCount > 0) {
    countTrend = `+${thisMonthCount} this month`;
  }

  const withRating = all.filter(
    (t) => t.rating !== null && t.rating !== undefined
  );
  const avgRating =
    withRating.length > 0
      ? (
          withRating.reduce((sum, t) => sum + (t.rating ?? 0), 0) /
          withRating.length
        ).toFixed(1)
      : "N/A";

  const approved = all.filter((t) => t.status === "approved").length;
  const approvalRate =
    totalCount > 0 ? Math.round((approved / totalCount) * 100) : 0;

  const videoCount = all.filter((t) => t.type === "video").length;

  const ratingDistribution = [1, 2, 3, 4, 5].map((stars) => {
    const count = all.filter((t) => t.rating === stars).length;
    const total = withRating.length || 1;
    return { stars, count, percentage: Math.round((count / total) * 100) };
  });

  const monthlyMap = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    monthlyMap.set(getMonthKey(d), 0);
  }
  for (const t of all) {
    const key = getMonthKey(new Date(t.created_at));
    if (monthlyMap.has(key)) {
      monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + 1);
    }
  }
  const monthlyCounts = Array.from(monthlyMap.entries()).map(
    ([key, value]) => ({
      label: getMonthLabel(key),
      value,
    })
  );

  const sourceMap = new Map<TestimonialSource, number>();
  for (const t of all) {
    sourceMap.set(t.source, (sourceMap.get(t.source) ?? 0) + 1);
  }
  const sourceBreakdown = Array.from(sourceMap.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);

  const statusMap = new Map<TestimonialStatus, number>();
  for (const t of all) {
    statusMap.set(t.status, (statusMap.get(t.status) ?? 0) + 1);
  }
  const statusBreakdown = {
    approved: statusMap.get("approved") ?? 0,
    pending: statusMap.get("pending") ?? 0,
    rejected: statusMap.get("rejected") ?? 0,
    archived: statusMap.get("archived") ?? 0,
  };

  const tagMap = new Map<string, number>();
  for (const t of all) {
    if (t.tags) {
      for (const tag of t.tags) {
        tagMap.set(tag, (tagMap.get(tag) ?? 0) + 1);
      }
    }
  }
  const topTags = Array.from(tagMap.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  const recent = all.slice(0, 10).map((t) => ({
    id: t.id,
    submitter_name: t.submitter_name,
    content: t.content,
    rating: t.rating,
    status: t.status,
    source: t.source,
    created_at: t.created_at,
  }));

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">Analytics</h2>
        <p className="text-muted-foreground mt-1">
          Insights and metrics for your testimonials.
        </p>
      </div>
      <AnalyticsView
        stats={{
          totalCount,
          countTrend,
          avgRating,
          approvalRate,
          videoCount,
        }}
        ratingDistribution={ratingDistribution}
        monthlyCounts={monthlyCounts}
        sourceBreakdown={sourceBreakdown}
        statusBreakdown={statusBreakdown}
        topTags={topTags}
        recent={recent}
        isEmpty={totalCount === 0}
      />
    </div>
  );
}
