import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, WashingMachine } from "@/components/icons";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Kebijakan privasi penggunaan platform SaaS LaundryKu.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl rounded-bubble border border-border bg-surface p-6 shadow-soft sm:p-10">
        <div className="mb-6 flex items-center justify-between gap-4 border-b border-border pb-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary">
              <WashingMachine className="text-lg" />
            </span>
            <span className="font-display text-lg font-extrabold text-foreground">
              LaundryKu
            </span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="text-sm" />
            Beranda
          </Link>
        </div>

        <h1 className="font-display text-2xl font-extrabold text-foreground sm:text-3xl">
          Kebijakan Privasi
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">
          Terakhir diperbarui: November 2026
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="font-display text-base font-extrabold text-foreground">
              1. Data yang Kami Kumpulkan
            </h2>
            <p className="mt-1.5">
              Saat Anda mendaftar atau masuk menggunakan Google atau email, LaundryKu
              mengumpulkan nama, alamat email, serta informasi usaha laundry yang Anda
              inputkan untuk keperluan pengelolaan akun dan operasional cabang.
            </p>
          </section>

          <section>
            <h2 className="font-display text-base font-extrabold text-foreground">
              2. Penggunaan Data
            </h2>
            <p className="mt-1.5">
              Data Anda digunakan secara eksklusif untuk menyediakan layanan kasir POS,
              manajemen antrean cucian, pencatatan stok, laporan keuangan, serta
              pembuatan invoice digital bagi pelanggan usaha laundry Anda. Kami tidak
              menjual atau membagikan data Anda kepada pihak ketiga.
            </p>
          </section>

          <section>
            <h2 className="font-display text-base font-extrabold text-foreground">
              3. Keamanan Data
            </h2>
            <p className="mt-1.5">
              Seluruh data disimpan secara terenkripsi di database Neon PostgreSQL
              dengan isolasi per akun pemilik usaha, serta sesi autentikasi dilindungi
              menggunakan cookie HttpOnly bertanda tangan kriptografis.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
