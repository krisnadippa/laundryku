"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Settings, WashingMachine, X } from "@/components/icons";
import type { AuthUser } from "@/lib/auth";
import { useBranch } from "./BranchProvider";
import { ADMIN_NAV_ITEMS, isAdminNavActive } from "./nav-items";

export function AdminSidebar({
  open,
  onClose,
  user,
}: {
  open: boolean;
  onClose: () => void;
  user: AuthUser;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { branch } = useBranch();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    onClose();
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={onClose}
          className="fixed inset-0 z-40 cursor-pointer bg-stone-900/40 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[17rem] flex-col border-r border-border bg-surface transition-transform duration-300 ease-out lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary">
              <WashingMachine className="text-xl" />
            </span>
            <span className="font-display text-lg font-extrabold leading-none text-foreground">
              LaundryKu
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
          >
            <X className="text-lg" />
          </button>
        </div>

        <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto p-3">
          <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
            Menu
          </p>
          <ul className="flex flex-col gap-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const active = isAdminNavActive(
                pathname,
                item.href,
                "exact" in item ? item.exact : false,
              );
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-colors duration-200 ${
                      active
                        ? "bg-primary text-on-primary shadow-soft"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }`}
                  >
                    <Icon className="shrink-0 text-base" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-border p-3">
          <div className="mb-2 rounded-xl bg-muted p-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              Cabang aktif
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-foreground">{branch.name}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {branch.address || user.businessName}
            </p>
          </div>
          <Link
            href="/admin/pengaturan"
            onClick={onClose}
            className="mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
          >
            <Settings className="shrink-0 text-base" />
            Pengaturan Invoice
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
          >
            <LogOut className="shrink-0 text-base" />
            Keluar akun ({user.name})
          </button>
        </div>
      </aside>
    </>
  );
}
