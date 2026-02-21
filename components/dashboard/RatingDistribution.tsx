"use client";

import { useEffect, useState } from "react";

interface RatingDistributionProps {
  distribution: { stars: number; count: number; percentage: number }[];
}

export function RatingDistribution({
  distribution,
}: RatingDistributionProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const sorted = [...distribution].sort((a, b) => b.stars - a.stars);

  return (
    <div className="space-y-3">
      {sorted.map((item) => (
        <div key={item.stars} className="flex items-center gap-3">
          <span className="w-8 text-right text-sm font-medium text-foreground shrink-0">
            {item.stars}
            <span className="text-[var(--gold)]">&#9733;</span>
          </span>
          <div className="flex-1 h-5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: mounted ? `${item.percentage}%` : "0%",
                backgroundColor: "var(--gold)",
                opacity: 0.85,
                transition: "width 600ms cubic-bezier(0.16, 1, 0.3, 1)",
                minWidth: item.count > 0 ? 4 : 0,
              }}
            />
          </div>
          <span className="w-8 text-right text-xs text-muted-foreground tabular-nums shrink-0">
            {item.count}
          </span>
        </div>
      ))}
    </div>
  );
}
