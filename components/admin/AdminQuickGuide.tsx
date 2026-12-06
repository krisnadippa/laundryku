"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowRight, Check, Sparkles, X } from "@/components/icons";
import { Button } from "@/components/ui";

const emptySubscribe = () => () => {};

type TourStep = {
  selector: string;
  title: string;
  description: string;
};

const TOUR_STEPS: TourStep[] = [
  {
    selector: 'a[href="/admin"]',
    title: "1. Dashboard Ringkasan",
    description:
      "Di sini Anda bisa memantau Omzet Kotor, Biaya Pemakaian Stok, Untung Bersih, serta grafik pendapatan 7 hari terakhir secara real-time.",
  },
  {
    selector: 'a[href="/admin/pos"]',
    title: "2. Kasir POS Laundry",
    description:
      "Gunakan menu POS untuk mencatat transaksi baru. Berat kiloan bisa diketik desimal (mis. 3.5 kg), bisa tambah layanan custom (Spring Bed/Karpet), lalu kirim link invoice ke WhatsApp.",
  },
  {
    selector: 'a[href="/admin/laundry"]',
    title: "3. Manajemen Antrean Laundry",
    description:
      "Pantau progres cucian, ubah tahap pengerjaan langsung lewat dropdown, dan klik tombol Kabari Selesai ke WhatsApp pelanggan saat cucian sudah beres.",
  },
  {
    selector: 'a[href="/admin/stok"]',
    title: "4. Manajemen Stok & Biaya",
    description:
      "Catat stok deterjen, parfum, dan kemasan. Setiap klik -1 Pakai otomatis mengurangi Omzet Kotor menjadi Untung Bersih di Dashboard.",
  },
  {
    selector: 'a[href="/admin/pengaturan"]',
    title: "5. Pengaturan Usaha & Invoice",
    description:
      "Atur logo, alamat usaha, nomor WhatsApp admin, dan rekening bank agar tampil rapi di invoice digital pelanggan Anda.",
  },
];

function findVisibleElement(selector: string): HTMLElement | null {
  const candidates = document.querySelectorAll<HTMLElement>(selector);
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

export function AdminQuickGuide({ userId }: { userId: string }) {
  const searchParams = useSearchParams();
  const isLoginSuccess = searchParams.get("login") === "success";
  const storageKey = `laundryku:tour_done:${userId}`;

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const [dismissedLoginAlert, setDismissedLoginAlert] = useState(false);
  const [tourDismissed, setTourDismissed] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  const isTourDoneInStorage =
    mounted &&
    (() => {
      try {
        return window.localStorage.getItem(storageKey) === "1";
      } catch {
        return false;
      }
    })();

  const showLoginAlert = isLoginSuccess && !dismissedLoginAlert;
  const showTour = mounted && !tourDismissed && !isTourDoneInStorage;
  const currentStep = TOUR_STEPS[stepIndex];

  useEffect(() => {
    if (!showTour || !currentStep) return;

    const updateRect = () => {
      const el = findVisibleElement(currentStep.selector);
      setTargetRect(el ? el.getBoundingClientRect() : null);
    };

    updateRect();
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);
    return () => {
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [showTour, currentStep]);

  const finishTour = () => {
    setTourDismissed(true);
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch {
      // Abaikan jika localStorage diblokir.
    }
  };

  if (!showLoginAlert && !showTour) return null;

  // Hitung posisi kartu popover agar tidak keluar layar
  const popoverStyle = (() => {
    if (!targetRect || typeof window === "undefined") return undefined;
    const isBottomNav = targetRect.top > window.innerHeight * 0.65;
    if (isBottomNav) {
      return {
        bottom: `${window.innerHeight - targetRect.top + 14}px`,
        left: "50%",
        transform: "translateX(-50%)",
      };
    }
    const left = Math.min(targetRect.right + 16, window.innerWidth - 360);
    const top = Math.max(16, Math.min(targetRect.top, window.innerHeight - 260));
    return {
      top: `${top}px`,
      left: `${Math.max(16, left)}px`,
    };
  })();

  return (
    <>
      {showLoginAlert && (
        <div
          role="status"
          className="mb-6 flex items-center justify-between gap-3 rounded-card border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-900 shadow-xs"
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

      {showTour && currentStep && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Product Tour LaundryKu"
          className="fixed inset-0 z-50"
        >
          {/* Spotlight / Overlay */}
          {targetRect ? (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed rounded-xl ring-4 ring-primary transition-all duration-300"
              style={{
                top: targetRect.top - 4,
                left: targetRect.left - 4,
                width: targetRect.width + 8,
                height: targetRect.height + 8,
                boxShadow: "0 0 0 9999px rgba(28, 25, 23, 0.55)",
              }}
            />
          ) : (
            <div
              aria-hidden="true"
              className="fixed inset-0 bg-stone-950/55 backdrop-blur-[1px]"
            />
          )}

          {/* Kartu Popover Product Tour */}
          <div
            style={popoverStyle}
            className={`fixed z-50 w-[min(21rem,calc(100vw-2rem))] rounded-bubble border border-border bg-surface p-5 shadow-lift transition-all duration-300 ${
              !popoverStyle ? "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-extrabold text-primary">
                <Sparkles className="text-xs" />
                Product Tour · {stepIndex + 1} / {TOUR_STEPS.length}
              </span>
              <button
                type="button"
                onClick={finishTour}
                aria-label="Tutup tour"
                className="cursor-pointer rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="text-sm" />
              </button>
            </div>

            <h3 className="mt-3 font-display text-base font-extrabold text-foreground">
              {currentStep.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {currentStep.description}
            </p>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={finishTour}
                className="cursor-pointer text-xs font-bold text-muted-foreground hover:text-foreground"
              >
                Lewati
              </button>

              <div className="flex items-center gap-2">
                {stepIndex > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  >
                    Kembali
                  </Button>
                )}
                {stepIndex < TOUR_STEPS.length - 1 ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() =>
                      setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))
                    }
                  >
                    Lanjut
                    <ArrowRight className="text-xs" />
                  </Button>
                ) : (
                  <Button type="button" size="sm" onClick={finishTour}>
                    <Check className="text-xs" />
                    Selesai
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
