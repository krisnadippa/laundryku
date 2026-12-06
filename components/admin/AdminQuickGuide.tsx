"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  Check,
  Package,
  Settings,
  ShoppingCart,
  Sparkles,
  WashingMachine,
  X,
} from "@/components/icons";

const emptySubscribe = () => () => {};

const GUIDE_STEPS = [
  {
    step: "1",
    title: "Atur Profil & Rekening",
    desc: "Isi logo, alamat, no. WA admin, dan rekening untuk invoice.",
    href: "/admin/pengaturan",
    icon: Settings,
  },
  {
    step: "2",
    title: "Buat Transaksi di POS",
    desc: "Ketik berat desimal atau layanan custom, lalu kirim invoice WA.",
    href: "/admin/pos",
    icon: ShoppingCart,
  },
  {
    step: "3",
    title: "Update Tahap Cucian",
    desc: "Ubah status ke Selesai lalu klik Kabari Selesai ke WhatsApp.",
    href: "/admin/laundry",
    icon: WashingMachine,
  },
  {
    step: "4",
    title: "Catat Pemakaian Stok",
    desc: "Klik -1 Pakai di Stok agar Untung Bersih terhitung otomatis.",
    href: "/admin/stok",
    icon: Package,
  },
];

export function AdminQuickGuide({ userId }: { userId: string }) {
  const searchParams = useSearchParams();
  const isLoginSuccess = searchParams.get("login") === "success";
  const storageKey = `laundryku:guide_dismissed:${userId}`;

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [dismissedLoginAlert, setDismissedLoginAlert] = useState(false);
  const [dismissedGuide, setDismissedGuide] = useState(false);

  const isGuideHiddenInStorage =
    mounted &&
    (() => {
      try {
        return window.localStorage.getItem(storageKey) === "1";
      } catch {
        return false;
      }
    })();

  const handleDismissGuide = () => {
    setDismissedGuide(true);
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch {
      // Abaikan jika localStorage diblokir.
    }
  };

  const showLoginAlert = isLoginSuccess && !dismissedLoginAlert;
  const showGuide = mounted && !dismissedGuide && !isGuideHiddenInStorage;

  if (!showLoginAlert && !showGuide) return null;

  return (
    <div className="mb-6 flex flex-col gap-4">
      {showLoginAlert && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-card border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900 shadow-xs"
        >
          <div className="flex items-center gap-2.5 text-sm font-bold">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <Check className="text-xs" />
            </span>
            <span>
              Login berhasil! Selamat datang di dashboard LaundryKu. Semua data di akun
              Anda terpisah dan aman.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDismissedLoginAlert(true)}
            aria-label="Tutup notifikasi login"
            className="shrink-0 cursor-pointer rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
          >
            <X className="text-base" />
          </button>
        </div>
      )}

      {showGuide && (
        <section
          aria-label="Panduan cepat pengguna baru"
          className="rounded-bubble border border-primary/20 bg-surface p-5 shadow-soft"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Sparkles />
              </span>
              <div>
                <h2 className="font-display text-base font-extrabold text-foreground">
                  Panduan Cepat Memulai LaundryKu
                </h2>
                <p className="text-xs text-muted-foreground">
                  Ikuti 4 langkah singkat berikut untuk mulai mengelola laundry Anda:
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDismissGuide}
              className="cursor-pointer rounded-xl border border-border px-3 py-1.5 text-xs font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Saya sudah paham, tutup
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {GUIDE_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.step}
                  href={item.href}
                  className="group flex flex-col gap-2 rounded-2xl border border-border bg-background/60 p-3.5 transition-all hover:border-primary/40 hover:bg-primary-soft/25"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-extrabold text-on-primary">
                      {item.step}
                    </span>
                    <Icon className="text-base text-muted-foreground transition-colors group-hover:text-primary" />
                  </div>
                  <p className="text-sm font-extrabold text-foreground">{item.title}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
