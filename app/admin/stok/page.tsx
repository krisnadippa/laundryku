import type { Metadata } from "next";
import { StokView } from "@/components/admin/StokView";

export const metadata: Metadata = {
  title: "Manajemen Stok",
  description: "Pantau dan atur persediaan deterjen serta perlengkapan laundry.",
};

export default function StokPage() {
  return <StokView />;
}
