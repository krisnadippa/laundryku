"use client";

import type { ComponentProps, ReactNode } from "react";

type Tone = "primary" | "accent" | "success" | "warning" | "danger" | "info";

const TONES: Record<Tone, { wrap: string; icon: string }> = {
  primary: { wrap: "bg-primary-soft", icon: "text-primary" },
  accent: { wrap: "bg-accent-soft", icon: "text-accent" },
  success: { wrap: "bg-emerald-100", icon: "text-emerald-700" },
  warning: { wrap: "bg-amber-100", icon: "text-amber-700" },
  danger: { wrap: "bg-red-100", icon: "text-red-700" },
  info: { wrap: "bg-sky-100", icon: "text-sky-700" },
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
  trend,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  tone?: Tone;
  trend?: { value: string; direction: "up" | "down" };
}) {
  const tones = TONES[tone];

  return (
    <div className="rounded-card border border-border bg-surface p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-1.5 font-display text-2xl font-extrabold leading-tight text-foreground">
            {value}
          </p>
        </div>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-bubble ${tones.wrap} ${tones.icon}`}
        >
          {icon}
        </span>
      </div>
      {(hint || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {trend && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${
                trend.direction === "up"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {trend.direction === "up" ? "▲" : "▼"} {trend.value}
            </span>
          )}
          {hint && <span className="text-muted-foreground">{hint}</span>}
        </div>
      )}
    </div>
  );
}

export function DataTable({
  children,
  className = "",
}: { children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full min-w-[46rem] border-collapse text-sm">
        {children}
      </table>
    </div>
  );
}

export function Th({
  children,
  align = "left",
  className = "",
}: {
  children?: ReactNode;
  align?: "left" | "right" | "center";
  className?: string;
}) {
  return (
    <th
      scope="col"
      className={`border-b border-border bg-muted/60 px-4 py-3 text-xs font-bold uppercase tracking-wide text-muted-foreground ${
        align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"
      } ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  align = "left",
  className = "",
  ...props
}: ComponentProps<"td"> & { align?: "left" | "right" | "center" }) {
  return (
    <td
      className={`border-b border-border px-4 py-3.5 text-foreground ${
        align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left"
      } ${className}`}
      {...props}
    >
      {children}
    </td>
  );
}

export function SegmentedControl({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex flex-wrap gap-1 rounded-xl bg-muted p-1"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`cursor-pointer rounded-lg px-3 py-1.5 text-sm font-bold transition-colors duration-200 ${
              active
                ? "bg-surface text-primary shadow-soft"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
