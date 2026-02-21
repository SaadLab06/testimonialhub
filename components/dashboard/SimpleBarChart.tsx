"use client";

import { useEffect, useState } from "react";

interface SimpleBarChartProps {
  data: { label: string; value: number; color?: string }[];
  height?: number;
}

export function SimpleBarChart({ data, height = 200 }: SimpleBarChartProps) {
  const [mounted, setMounted] = useState(false);
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  if (data.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-sm text-muted-foreground"
        style={{ height }}
      >
        No data available
      </div>
    );
  }

  return (
    <div className="flex items-end gap-2" style={{ height }}>
      {data.map((item, i) => {
        const barHeight = mounted
          ? (item.value / maxValue) * (height - 40)
          : 0;
        const color = item.color || "var(--chart-1)";

        return (
          <div
            key={i}
            className="flex flex-1 flex-col items-center gap-1"
          >
            <span
              className="text-xs font-medium tabular-nums"
              style={{ color }}
            >
              {item.value}
            </span>
            <div
              className="w-full rounded-t-md"
              style={{
                height: barHeight,
                backgroundColor: color,
                opacity: 0.85,
                transition: "height 600ms cubic-bezier(0.16, 1, 0.3, 1)",
                minHeight: item.value > 0 ? 4 : 0,
              }}
            />
            <span className="text-[10px] text-muted-foreground truncate w-full text-center">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
