import Link from "next/link";
import { ArrowRight, Check } from "@/components/icons";
import { Badge, Button, Card, CardBody } from "@/components/ui";

const PLANS = [
  {
    name: "Pemula",
    price: "Rp0",
    period: "gratis selamanya",
    description: "Untuk laundry rumahan yang baru mulai.",
    features: [
      "1 cabang",
      "POS laundry & antrean",
      "Manajemen stok dasar",
      "Laporan harian",
    ],
    cta: "Mulai Gratis",
    highlighted: false,
  },
  {
    name: "Bisnis",
    price: "Rp99rb",
    period: "per bulan",
    description: "Semua fitur lengkap untuk usaha laundry yang sedang berkembang.",
    features: [
      "Multi cabang tanpa batas",
      "POS laundry & layanan custom",
      "Invoice digital PDF & kirim WhatsApp",
      "Laporan omzet kotor & untung bersih",
      "Manajemen stok & peringatan menipis",
      "Dukungan WhatsApp prioritas",
    ],
    cta: "Coba Gratis 14 Hari",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Hubungi Kami",
    period: "penyesuaian khusus",
    description: "Untuk jaringan laundry besar dengan kebutuhan khusus.",
    features: [
      "Cabang tanpa batas",
      "Rekonsiliasi antar cabang",
      "API & integrasi custom",
    ],
    cta: "Hubungi Tim Kami",
    highlighted: false,
  },
];

export function Pricing() {
  return (
    <section id="harga" className="scroll-mt-20 py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-wide text-primary">
            Harga
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Harga jujur, sesuai jumlah cabang
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Mulai gratis, naikkan paket saat bisnis berkembang. Batalkan kapan saja.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-5 lg:grid-cols-3">
          {PLANS.map((plan) => (
            <Card
              key={plan.name}
              className={
                plan.highlighted
                  ? "relative border-2 border-primary shadow-lift lg:-translate-y-3"
                  : ""
              }
            >
              {plan.highlighted && (
                <Badge
                  tone="primary"
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-xs"
                >
                  Paling populer
                </Badge>
              )}
              <CardBody className="flex flex-col gap-5">
                <div>
                  <h3 className="font-display text-xl font-extrabold text-foreground">
                    {plan.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
                </div>

                <div>
                  <p className="font-display text-3xl font-extrabold leading-none text-foreground">
                    {plan.price}
                  </p>
                  <p className="mt-1.5 text-sm text-muted-foreground">{plan.period}</p>
                </div>

                <ul className="flex flex-col gap-2.5 border-t border-border pt-5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="mt-0.5 shrink-0 text-emerald-600" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link href="/login" className="mt-auto block">
                  <Button
                    variant={plan.highlighted ? "primary" : "outline"}
                    className="w-full"
                  >
                    {plan.cta}
                    <ArrowRight />
                  </Button>
                </Link>
              </CardBody>
            </Card>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Semua paket termasuk garansi uptime 99,9% dan pembaruan gratis.
        </p>
      </div>
    </section>
  );
}
