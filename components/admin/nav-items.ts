import {
  Building2,
  LayoutDashboard,
  Package,
  ShoppingCart,
  WashingMachine,
} from "@/components/icons";

export const ADMIN_NAV_ITEMS = [
  {
    href: "/admin",
    label: "Dashboard",
    shortLabel: "Beranda",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: "/admin/laundry",
    label: "Manajemen Laundry",
    shortLabel: "Laundry",
    icon: WashingMachine,
  },
  {
    href: "/admin/pos",
    label: "POS Laundry",
    shortLabel: "POS",
    icon: ShoppingCart,
  },
  {
    href: "/admin/stok",
    label: "Manajemen Stok",
    shortLabel: "Stok",
    icon: Package,
  },
  {
    href: "/admin/cabang",
    label: "Manajemen Cabang",
    shortLabel: "Cabang",
    icon: Building2,
  },
] as const;

export function isAdminNavActive(pathname: string, href: string, exact?: boolean): boolean {
  return exact ? pathname === href : pathname.startsWith(href);
}
