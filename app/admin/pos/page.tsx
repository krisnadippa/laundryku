import type { Metadata } from "next";
import { PosView } from "@/components/admin/PosView";

export const metadata: Metadata = {
  title: "POS Laundry",
  description: "Kasir laundry: pilih layanan, pelanggan, dan proses pembayaran.",
};

export default function PosPage() {
  return <PosView />;
}
