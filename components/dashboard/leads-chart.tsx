"use client";

import type { LeadStatus } from "@/types";

interface LeadsChartProps {
  data: Record<LeadStatus, number>;
  isLoading?: boolean;
}

const statusConfig: Record<LeadStatus, { label: string; color: string }> = {
  NEW: { label: "Novo", color: "bg-chart-1" },
  CONTACTED: { label: "Contatado", color: "bg-chart-2" },
  NEGOTIATION: { label: "Negociacao", color: "bg-chart-3" },
  WON: { label: "Ganho", color: "bg-success" },
  LOST: { label: "Perdido", color: "bg-destructive" },
};

export function LeadsChart({ data, isLoading }: LeadsChartProps) {
  const statuses: LeadStatus[] = [
    "NEW",
    "CONTACTED",
    "NEGOTIATION",
    "WON",
    "LOST",
  ];
  const total = Object.values(data).reduce((sum, val) => sum + val, 0);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-3 animate-pulse rounded-full bg-muted" />
          </div>
        ))}
      </div>
    );
  }

  if (total === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-muted-foreground">
        Nenhum lead cadastrado ainda
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {statuses.map((status) => {
        const count = data[status] || 0;
        const percentage = total > 0 ? (count / total) * 100 : 0;
        const config = statusConfig[status];

        return (
          <div key={status} className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{config.label}</span>
              <span className="font-medium text-foreground">
                {count} ({percentage.toFixed(0)}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full transition-all duration-500 ${config.color}`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
