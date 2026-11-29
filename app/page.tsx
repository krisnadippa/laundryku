import type { Metadata } from "next";
import { LandingNav } from "@/components/landing/LandingNav";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Pricing } from "@/components/landing/Pricing";
import { Faq, LandingCta } from "@/components/landing/Faq";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "LaundryKu — SaaS Laundry Digital untuk Multi Cabang",
  description:
    "Kelola laundry kiloan dan satuan dalam satu dashboard: antrean cucian, POS, stok deterjen, dan manajemen cabang. Gratis 14 hari.",
};

const STATS = [
  { value: "1.200+", label: "Laundry aktif" },
  { value: "3.400+", label: "Cabang terdaftar" },
  { value: "99,9%", label: "Uptime platform" },
  { value: "4,9/5", label: "Rating pengguna" },
];

export default function Home() {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <LandingNav />
      <main className="flex-1">
        <Hero />

        {/* Statistik */}
        <section aria-label="Statistik pengguna" className="border-y border-border bg-white py-10">
          <div className="mx-auto grid w-full max-w-[80rem] grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-3xl font-extrabold text-foreground sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm font-medium text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <Features />
        <HowItWorks />
        <Pricing />
        <Faq />
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  );
}
