import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, WashingMachine } from "@/components/icons";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: "Syarat dan ketentuan layanan platform SaaS LaundryKu.",
};

export default function TermsPage() {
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
          Syarat &amp; Ketentuan Layanan
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">
          Terakhir diperbarui: November 2026
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="font-display text-base font-extrabold text-foreground">
              1. Penggunaan Layanan
            </h2>
            <p className="mt-1.5">
              LaundryKu menyediakan platform manajemen operasional laundry berbasis
              web. Anda bertanggung jawab penuh atas keakuratan data transaksi,
              pelanggan, dan stok yang Anda catat di dalam akun Anda.
            </p>
          </section>

          <section>
            <h2 className="font-display text-base font-extrabold text-foreground">
              2. Akun &amp; Keamanan
            </h2>
            <p className="mt-1.5">
              Anda wajib menjaga kerahasiaan akses akun Google maupun kata sandi
              email yang digunakan untuk masuk ke dashboard LaundryKu.
            </p>
          </section>

          <section>
            <h2 className="font-display text-base font-extrabold text-foreground">
              3. Perubahan Layanan
            </h2>
            <p className="mt-1.5">
              Kami dapat memperbarui fitur dan ketentuan layanan dari waktu ke waktu
              untuk meningkatkan kualitas dan keandalan platform.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
