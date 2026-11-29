"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CircleCheck, Sparkles } from "@/components/icons";

export function Hero() {
  return (
    <section className="relative min-h-[38rem] overflow-hidden bg-background sm:min-h-[44rem] lg:min-h-[48rem]">
      {/* Gambar Full Background Toko Laundry Kartun (z-0 agar berada di atas warna background dasar) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <Image
          src="/hero-laundry-bg-full.jpg"
          alt="Latar belakang toko laundry kartun dengan mesin cuci dan petugas"
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-right sm:object-[78%_center] lg:object-right"
        />

        {/* Gradien pelindung teks di sisi kiri agar tulisan sangat rapi, tajam, dan kontras */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-transparent lg:w-[60%]" />
        {/* Gradien transisi halus di bagian atas & bawah agar menyatu sempurna dengan navbar & section berikutnya */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background to-transparent" />
        <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-background/80 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[80rem] flex-col justify-center px-4 pb-16 pt-12 sm:px-6 lg:min-h-[48rem] lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Sisi Kiri: Teks & Aksi Utama (Dengan background pelindung halus) */}
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-surface/95 px-3.5 py-1.5 text-xs font-bold text-primary shadow-xs backdrop-blur-md">
              <Sparkles />
              SaaS laundry #1 untuk bisnis laundry modern
            </span>

            <h1 className="font-display text-[2.5rem] font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-[3.75rem]">
              Cucian rapi,
              <br />
              <span className="text-primary">bisnis laundry</span>
              <br />
              makin untung
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              LaundryKu menyatukan antrean cucian, kasir POS, stok deterjen, dan laporan
              cabang dalam satu dashboard. Tidak perlu mencatat manual, tidak perlu
              pusing pindah cabang.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-bold text-on-primary shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90"
              >
                Mulai Gratis 14 Hari
                <ArrowRight />
              </Link>
              <a
                href="#cara-pakai"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface/90 px-6 text-base font-bold text-foreground backdrop-blur-md transition-colors duration-200 hover:border-primary/40 hover:bg-primary-soft/40"
              >
                Lihat Cara Pakainya
              </a>
            </div>

            <ul className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-x-6">
              {["Tanpa kartu kredit", "Gratis 14 hari", "Bisa pindah cabang"].map((item) => (
                <li key={item} className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                  <CircleCheck className="shrink-0 text-emerald-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
