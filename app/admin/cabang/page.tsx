import type { Metadata } from "next";
import { CabangView } from "@/components/admin/CabangView";

export const metadata: Metadata = {
  title: "Manajemen Cabang",
  description: "Kelola jaringan cabang laundry dan pindah cabang aktif.",
};

export default function CabangPage() {
  return <CabangView />;
}
