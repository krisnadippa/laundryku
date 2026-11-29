"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bell, LogOut, Search, Settings, WashingMachine } from "@/components/icons";
import type { AuthUser } from "@/lib/auth";

export function AdminTopbar({
  onOpenMenu,
  title,
  user,
}: {
  onOpenMenu: () => void;
  title: string;
  user: AuthUser;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="flex items-center gap-2.5 px-4 py-3 sm:gap-3 sm:px-6">
        <Link
          href="/admin"
          className="flex shrink-0 items-center gap-2 lg:hidden"
          aria-label="LaundryKu Dashboard"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary shadow-xs">
            <WashingMachine className="text-lg" />
          </span>
        </Link>

        <h1 className="min-w-0 truncate text-base font-extrabold text-foreground">
          {title}
        </h1>

        <div className="relative ml-auto hidden min-w-0 max-w-xs flex-1 md:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari pesanan, pelanggan…"
            aria-label="Cari data laundry"
            className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-3">
          <Link
            href="/admin/pengaturan"
            aria-label="Pengaturan usaha dan invoice"
            title="Pengaturan"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-muted"
          >
            <Settings className="text-lg" />
          </Link>

          <button
            type="button"
            aria-label="Notifikasi"
            className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-muted"
          >
            <Bell className="text-lg" />
          </button>

          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Buka info cabang dan akun"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-accent-soft text-xs font-extrabold text-accent transition-colors hover:bg-accent/20 lg:hidden"
          >
            {user.initials}
          </button>
        </div>

        <div className="hidden items-center gap-2.5 border-l border-border pl-3 lg:flex">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-sm font-extrabold text-accent">
            {user.initials}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="max-w-[9rem] truncate text-sm font-bold text-foreground">
              {user.name}
            </span>
            <span className="text-xs text-muted-foreground">{user.role}</span>
          </span>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar akun"
            title="Keluar akun"
            className="ml-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut className="text-base" />
          </button>
        </div>
      </div>
    </header>
  );
}
