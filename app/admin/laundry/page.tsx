import type { Metadata } from "next";
import { LaundryView } from "@/components/admin/LaundryView";

export const metadata: Metadata = {
  title: "Manajemen Laundry",
  description: "Kelola antrean, status, dan pembayaran pesanan laundry.",
};

export default function LaundryPage() {
  return <LaundryView />;
}
