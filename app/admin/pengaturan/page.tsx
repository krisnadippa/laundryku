import type { Metadata } from "next";
import { SettingsView } from "@/components/admin/SettingsView";

export const metadata: Metadata = {
  title: "Pengaturan",
  description: "Atur profil usaha, logo, nomor rekening, dan informasi invoice digital.",
};

export default function PengaturanPage() {
  return <SettingsView />;
}
