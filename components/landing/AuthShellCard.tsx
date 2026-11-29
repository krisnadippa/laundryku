import { Suspense } from "react";
import Link from "next/link";
import { WashingMachine } from "@/components/icons";
import { LoginForm, type AuthMode } from "./LoginForm";

export function AuthShellCard({ mode }: { mode: AuthMode }) {
  const isRegister = mode === "register";

  return (
    <div className="grid w-full max-w-5xl overflow-hidden rounded-bubble border border-border bg-surface shadow-lift lg:grid-cols-2">
      <LoginAside mode={mode} />

      <div className="flex flex-col justify-center p-6 sm:p-10">
        {/* Switcher Masuk / Daftar */}
        <div
          role="tablist"
          aria-label="Pilih mode autentikasi"
          className="mb-6 grid grid-cols-2 rounded-xl bg-muted p-1"
        >
          <Link
            href="/login"
            role="tab"
            aria-selected={!isRegister}
            className={`rounded-lg py-2 text-center text-sm font-bold transition-all duration-200 ${
              !isRegister
                ? "bg-surface text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Masuk
          </Link>
          <Link
            href="/register"
            role="tab"
            aria-selected={isRegister}
            className={`rounded-lg py-2 text-center text-sm font-bold transition-all duration-200 ${
              isRegister
                ? "bg-surface text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Daftar Gratis
          </Link>
        </div>

        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          {isRegister ? "Mulai kelola laundry lebih rapi" : "Selamat datang kembali"}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {isRegister
            ? "Buat akun SaaS LaundryKu dan coba gratis selama 14 hari."
            : "Masuk untuk melanjutkan mengelola operasional cabang Anda."}
        </p>

        <div className="mt-6">
          <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
            <LoginForm mode={mode} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export function LoginAside({ mode = "login" }: { mode?: AuthMode }) {
  const isRegister = mode === "register";

  return (
    <aside className="relative hidden overflow-hidden bg-primary p-10 text-on-primary lg:flex lg:flex-col lg:justify-between">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-accent/25 blur-3xl"
      />

      <div className="relative">
        <span className="flex h-12 w-12 items-center justify-center rounded-bubble bg-white/15 text-2xl">
          <WashingMachine />
        </span>
        <h2 className="mt-6 font-display text-3xl font-extrabold leading-tight">
          {isRegister
            ? "Buka cabang laundry baru tanpa repot pembukuan."
            : "Kelola semua cabang laundry Anda dari satu tempat."}
        </h2>
        <p className="mt-3 max-w-sm text-base leading-relaxed text-on-primary/85">
          Antrean cucian, kasir POS, stok deterjen, dan laporan — semuanya sudah rapi
          dalam satu platform SaaS.
        </p>
      </div>

      <ul className="relative mt-10 flex flex-col gap-3">
        {[
          "Login sekali klik dengan akun Google",
          "Beralih cabang kapan saja tanpa logout",
          "Peringatan stok deterjen & parfum otomatis",
          "Laporan pendapatan per cabang real-time",
        ].map((item) => (
          <li key={item} className="flex items-center gap-2.5 text-sm font-semibold">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-[11px]">
              ✓
            </span>
            {item}
          </li>
        ))}
      </ul>
    </aside>
  );
}
