import {
  Building2,
  Layers,
  Package,
  ShoppingCart,
  TrendingUp,
  WashingMachine,
} from "@/components/icons";
import { Card, CardBody } from "@/components/ui";

const FEATURES = [
  {
    icon: <WashingMachine />,
    title: "Manajemen Laundry",
    description:
      "Satu papan antrean untuk semua pesanan. Ubah status cucian hanya dengan satu klik, dari Diterima sampai Selesai.",
    tone: "bg-primary-soft text-primary",
  },
  {
    icon: <ShoppingCart />,
    title: "POS Laundry",
    description:
      "Kasir cepat dengan pilihan paket kiloan dan satuan. Hitung total, diskon, dan kembalian otomatis.",
    tone: "bg-accent-soft text-accent",
  },
  {
    icon: <Package />,
    title: "Manajemen Stok",
    description:
      "Pantau deterjen, pewangi, dan perlengkapan. Peringatan otomatis saat stok menyentuh batas minimum.",
    tone: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: <Building2 />,
    title: "Manajemen Cabang",
    description:
      "Beralih antar cabang dalam satu klik. Semua data langsung mengikuti cabang yang sedang Anda kelola.",
    tone: "bg-sky-100 text-sky-700",
  },
  {
    icon: <TrendingUp />,
    title: "Laporan Otomatis",
    description:
      "Pendapatan 7 hari, status antrean, dan performa per cabang tersaji rapi setiap hari.",
    tone: "bg-violet-100 text-violet-700",
  },
  {
    icon: <Layers />,
    title: "Multi Peran",
    description:
      "Batasi akses untuk kasir, operator, dan pemilik. Semua aktivitas tercatat dan bisa diaudit.",
    tone: "bg-amber-100 text-amber-700",
  },
];

export function Features() {
  return (
    <section id="fitur" className="scroll-mt-20 py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-wide text-primary">
            Fitur Lengkap
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Semua yang laundry butuh, dalam satu dashboard
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Berhenti memakai buku catatan dan beberapa aplikasi terpisah. LaundryKu
            menyatukan semuanya.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="transition-transform duration-200 hover:-translate-y-1">
              <CardBody className="flex flex-col gap-3">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-bubble text-xl ${feature.tone}`}
                >
                  {feature.icon}
                </span>
                <h3 className="font-display text-lg font-extrabold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </CardBody>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
