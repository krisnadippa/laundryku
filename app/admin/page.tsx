import type { Metadata } from "next";
import { DashboardView } from "@/components/admin/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Ringkasan operasional laundry multi cabang.",
};

export default function AdminDashboardPage() {
  return <DashboardView />;
}
