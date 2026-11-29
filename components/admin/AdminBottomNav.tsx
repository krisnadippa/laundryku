"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_NAV_ITEMS, isAdminNavActive } from "./nav-items";

/**
 * Bottom navigation bar khusus tampilan mobile & tablet (< lg)
 * agar akses antar menu admin cepat dijangkau dengan satu ibu jari.
 */
export function AdminBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi mobile admin"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_-12px_rgb(28_25_23/0.14)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5 gap-1">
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
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-bold transition-all duration-200 ${
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                }`}
              >
                <Icon className={`text-lg transition-transform duration-200 ${active ? "scale-110" : ""}`} />
                <span className="truncate leading-none">{item.shortLabel}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
