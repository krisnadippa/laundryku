"use client";

import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import type { AuthUser } from "@/lib/auth";
import { AdminBottomNav } from "./AdminBottomNav";
import { AdminQuickGuide } from "./AdminQuickGuide";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopbar } from "./AdminTopbar";
import { BranchProvider } from "./BranchProvider";

const TITLES: { prefix: string; title: string }[] = [
  { prefix: "/admin/laundry", title: "Manajemen Laundry" },
  { prefix: "/admin/pos", title: "POS Laundry" },
  { prefix: "/admin/stok", title: "Manajemen Stok" },
  { prefix: "/admin/cabang", title: "Manajemen Cabang" },
  { prefix: "/admin/pengaturan", title: "Pengaturan" },
];

export function AdminShell({
  user,
  children,
}: {
  user: AuthUser;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  const title =
    TITLES.find((entry) => pathname.startsWith(entry.prefix))?.title ?? "Dashboard";

  return (
    <BranchProvider>
      <div className="min-h-screen bg-background">
        <AdminSidebar open={menuOpen} onClose={() => setMenuOpen(false)} user={user} />
        <div className="lg:pl-[17rem]">
          <AdminTopbar onOpenMenu={() => setMenuOpen(true)} title={title} user={user} />
          <main className="px-4 pt-5 pb-24 sm:px-6 sm:pt-6 lg:px-8 lg:pb-8">
            <div className="mx-auto w-full max-w-[90rem]">
              <Suspense fallback={null}>
                <AdminQuickGuide userId={user.id} />
              </Suspense>
              {children}
            </div>
          </main>
        </div>
        <AdminBottomNav />
      </div>
    </BranchProvider>
  );
}
