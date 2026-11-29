"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, Check, ChevronDown } from "@/components/icons";
import { useBranch } from "./BranchProvider";

export function BranchSwitcher({ compact = false }: { compact?: boolean }) {
  const { branch, branches, setBranchId, ready } = useBranch();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Cabang aktif: ${branch.name}. Ganti cabang`}
        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-surface transition-colors duration-200 hover:border-primary/40 ${
          compact ? "h-10 px-3" : "h-11 px-3.5"
        }`}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xs font-extrabold text-primary">
          {ready ? branch.code : "··"}
        </span>
        {!compact && (
          <span className="hidden min-w-0 flex-col items-start leading-tight sm:flex">
            <span className="text-[11px] font-medium text-muted-foreground">Cabang aktif</span>
            <span className="truncate text-sm font-bold text-foreground">{branch.name}</span>
          </span>
        )}
        <ChevronDown
          className={`shrink-0 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Daftar cabang"
          className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-card border border-border bg-surface p-1.5 shadow-lift"
        >
          <p className="px-2.5 py-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
            Pindah cabang
          </p>
          {branches.map((item) => {
            const selected = item.id === branch.id;
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setBranchId(item.id);
                  setOpen(false);
                }}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors duration-150 ${
                  selected ? "bg-primary-soft" : "hover:bg-muted"
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold ${
                    selected ? "bg-primary text-on-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {item.code}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-foreground">{item.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{item.manager}</span>
                </span>
                {selected && <Check className="shrink-0 text-primary" />}
              </button>
            );
          })}
          <p className="flex items-center gap-2 border-t border-border px-2.5 py-2.5 text-xs text-muted-foreground">
            <Building2 className="shrink-0" />
            Data seluruh halaman mengikuti cabang aktif.
          </p>
        </div>
      )}
    </div>
  );
}
