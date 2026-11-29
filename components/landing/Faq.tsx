import Link from "next/link";
import { ArrowRight, WashingMachine } from "@/components/icons";
import { Button } from "@/components/ui";

const FAQS = [
  {
    q: "Apakah bisa dipakai untuk laundry kiloan dan satuan sekaligus?",
    a: "Bisa. Di POS Anda bisa menentukan layanan per pesanan — sebagian pakai paket kiloan, sebagian lagi satu per satu. Semuanya masuk ke satu antrean.",
  },
  {
    q: "Bagaimana kalau saya punya banyak cabang?",
    a: "Tambahkan cabang sebanyak yang Anda punya di menu Manajemen Cabang. Gunakan tombol ganti cabang di bagian atas untuk berpindah, dan seluruh halaman dashboard langsung menyesuaikan.",
  },
  {
    q: "Apakah stok deterjen berkurang otomatis?",
    a: "Belum otomatis pada versi demo ini, tetapi stok dapat dikoreksi manual lewat tombol +/- dan Anda akan mendapat peringatan ketika stok menyentuh batas minimum.",
  },
  {
    q: "Data laundry saya aman?",
    a: "Seluruh data tersimpan di akun Anda dan terisolasi per cabang. Role kasir hanya melihat cabang yang ditugaskan.",
  },
  {
    q: "Bisa dipakai di HP atau tablet?",
    a: "Bisa. Tampilan kami menyesuaikan layar HP, tablet, maupun desktop, jadi kasir bisa buka dari HP di depan mesin cuci.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 bg-white py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <span className="text-sm font-bold uppercase tracking-wide text-primary">
              FAQ
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Pertanyaan yang sering ditanyakan
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              Masih ada pertanyaan? Tim kami siap membantu lewat WhatsApp.
            </p>
            <Link href="/login" className="mt-6 inline-block">
              <Button variant="outline">
                Mulai-trial Sekarang
                <ArrowRight />
              </Button>
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group rounded-card border border-border bg-surface p-5 transition-colors duration-200 open:border-primary/40"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-sm font-bold text-foreground marker:hidden">
                  {faq.q}
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs text-primary transition-transform duration-200 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandingCta() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-bubble bg-primary px-6 py-12 text-center sm:px-12 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -right-16 h-64 w-64 rounded-full bg-accent/30 blur-2xl"
          />
          <div className="relative">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-bubble bg-white/15 text-2xl text-on-primary">
              <WashingMachine />
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-on-primary sm:text-4xl">
              Siap kelola laundry jadi lebih rapi?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-on-primary/85">
              Bergabung dengan ratusan laundry yang sudah rapi dalam mengelola
              operasionalnya. Gratis 14 hari, tanpa kartu kredit.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-base font-bold text-primary transition-transform duration-200 hover:-translate-y-0.5"
              >
                Buat Akun Gratis
                <ArrowRight />
              </Link>
              <a
                href="#cara-pakai"
                className="inline-flex h-12 items-center justify-center rounded-xl border-2 border-white/40 px-6 text-base font-bold text-on-primary transition-colors duration-200 hover:bg-white/10"
              >
                Lihat Demo
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
