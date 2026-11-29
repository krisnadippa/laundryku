import type { Metadata } from "next";
import Link from "next/link";
import { AuthShellCard } from "@/components/landing/AuthShellCard";
import { ChevronLeft, WashingMachine } from "@/components/icons";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun LaundryKu menggunakan email atau Google untuk mengelola laundry Anda.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2.5 px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
            <WashingMachine className="text-xl" />
          </span>
          <span className="font-display text-xl font-extrabold leading-none text-foreground">
            LaundryKu
          </span>
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ChevronLeft className="text-sm" />
          Kembali ke beranda
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-6 sm:px-8">
        <AuthShellCard mode="login" />
      </main>
    </div>
  );
}
