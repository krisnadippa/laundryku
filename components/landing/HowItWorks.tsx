import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CircleCheck,
  LayoutDashboard,
  LogIn,
  Package,
  ShoppingCart,
  WashingMachine,
} from "@/components/icons";

const STEPS = [
  {
    number: 1,
    icon: <LogIn />,
    title: "Daftar & Masuk Sekali Klik dengan Google",
    description:
      "Buat akun LaundryKu dalam hitungan detik menggunakan akun Google atau email. Setelah daftar, isi profil usaha (nama laundry, alamat, nomor admin, rekening, dan logo) agar langsung tampil rapi di invoice pelanggan.",
    detail: [
      "Login cepat dengan Google OAuth atau email",
      "Onboarding profil usaha & rekening transfer",
      "Logo opsional — otomatis pakai nama laundry jika kosong",
    ],
    image: "/tutorial/step-1-login.jpg",
    imageAlt: "Tampilan halaman masuk dan daftar akun LaundryKu",
    url: "app.laundryku.id/login",
    tone: "bg-primary-soft text-primary",
  },
  {
    number: 2,
    icon: <LayoutDashboard />,
    title: "Pantau Omzet Kotor & Untung Bersih di Dashboard",
    description:
      "Semua ringkasan operasional cabang tampil langsung dari database: Omzet Kotor, Biaya Pemakaian Stok, Untung Bersih, grafik pendapatan 7 hari, hingga distribusi status antrean cucian.",
    detail: [
      "Untung bersih dihitung otomatis (Omzet − Biaya Stok)",
      "Grafik pendapatan 7 hari terakhir yang interaktif",
      "Ringkasan antrean aktif dan berat total cucian",
    ],
    image: "/tutorial/step-2-dashboard.jpg",
    imageAlt: "Tampilan Dashboard ringkasan omzet dan untung bersih LaundryKu",
    url: "app.laundryku.id/admin",
    tone: "bg-emerald-100 text-emerald-700",
  },
  {
    number: 3,
    icon: <ShoppingCart />,
    title: "Catat Transaksi Cepat di Kasir POS",
    description:
      "Pilih layanan kiloan (bisa ketik berat desimal seperti 2.5 kg atau 3.2 kg), layanan satuan, atau tambahkan Layanan Custom seperti Spring Bed & Karpet dengan harga bebas.",
    detail: [
      "Berat desimal otomatis menghitung total tagihan",
      "Dukungan layanan custom (Spring Bed, Karpet, dll)",
      "Selesai transaksi langsung kirim link Invoice Digital ke WhatsApp atau cetak PDF",
    ],
    image: "/tutorial/step-3-pos.jpg",
    imageAlt: "Tampilan kasir POS LaundryKu dengan layanan custom",
    url: "app.laundryku.id/admin/pos",
    tone: "bg-sky-100 text-sky-700",
  },
  {
    number: 4,
    icon: <WashingMachine />,
    title: "Kelola Antrean & Kabari Selesai via WhatsApp",
    description:
      "Pantau seluruh pesanan berdasarkan tahap pengerjaan. Admin bisa langsung memilih tahap (Diterima, Dicuci, Disetrika, Selesai) dan klik tombol Kabari Selesai jika cucian sudah siap diambil.",
    detail: [
      "Filter status antrean dan pencarian kode/pelanggan",
      "Dropdown pilih tahap langsung tanpa klik berulang",
      "Tombol Kabari Selesai otomatis bawa template WhatsApp + status lunas/tagihan",
    ],
    image: "/tutorial/step-4-laundry.jpg",
    imageAlt: "Tampilan Manajemen Laundry dan tombol Kabari Selesai",
    url: "app.laundryku.id/admin/laundry",
    tone: "bg-accent-soft text-accent",
  },
  {
    number: 5,
    icon: <Package />,
    title: "Kontrol Stok Deterjen & Biaya Pemakaian",
    description:
      "Catat persediaan deterjen, parfum, dan kemasan. Setiap kali klik -1 Pakai, biaya pemakaian otomatis tercatat dan langsung mengurangi Omzet Kotor menjadi Untung Bersih di Dashboard.",
    detail: [
      "Peringatan otomatis saat stok menipis di bawah batas minimum",
      "Tombol -1 Pakai & +1 Restock mencatat riwayat biaya",
      "Total biaya pemakaian & belanja restock tampil jelas",
    ],
    image: "/tutorial/step-5-stok.png",
    imageAlt: "Tampilan Manajemen Stok deterjen dan perlengkapan LaundryKu",
    url: "app.laundryku.id/admin/stok",
    tone: "bg-amber-100 text-amber-700",
  },
  {
    number: 6,
    icon: <Building2 />,
    title: "Kelola Banyak Cabang dalam Satu Akun",
    description:
      "Tambah cabang baru kapan saja, pantau omzet masing-masing cabang, dan beralih antar cabang dengan satu klik tanpa perlu logout.",
    detail: [
      "Tambah cabang baru dengan kode cabang otomatis",
      "Pantau omzet harian & total pesanan per cabang",
      "Aktifkan atau nonaktifkan cabang sesuai kebutuhan",
    ],
    image: "/tutorial/step-6-cabang.png",
    imageAlt: "Tampilan Manajemen Cabang multi-outlet LaundryKu",
    url: "app.laundryku.id/admin/cabang",
    tone: "bg-indigo-100 text-indigo-700",
  },
];

export function HowItWorks() {
  return (
    <section
      id="cara-pakai"
      className="border-y border-border bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[80rem] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-accent-soft px-3.5 py-1 text-xs font-bold text-accent">
            Cara Pakai &amp; Tutorial
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Dari daftar sampai kelola cabang, semua serba rapi
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Ikuti 6 langkah sederhana berikut untuk menjalankan operasional laundry Anda
            secara digital dari HP maupun komputer.
          </p>
        </div>

        <div className="mt-14 flex flex-col gap-12 lg:gap-16">
          {STEPS.map((step, index) => {
            const imageFirst = index % 2 === 1;
            return (
              <div
                key={step.number}
                className="grid grid-cols-1 items-center gap-8 rounded-bubble border border-border bg-background/60 p-5 shadow-soft sm:p-8 lg:grid-cols-12 lg:gap-10"
              >
                {/* Penjelasan */}
                <div
                  className={`flex flex-col gap-4 lg:col-span-5 ${
                    imageFirst ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg ${step.tone}`}
                    >
                      {step.icon}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                      Langkah {step.number}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-extrabold leading-snug text-foreground sm:text-2xl">
                    {step.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {step.description}
                  </p>

                  <ul className="mt-1 flex flex-col gap-2">
                    {step.detail.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-sm font-semibold text-foreground"
                      >
                        <CircleCheck className="mt-0.5 shrink-0 text-emerald-600" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Gambar Screenshot dengan Frame Browser macOS */}
                <div
                  className={`lg:col-span-7 ${
                    imageFirst ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="overflow-hidden rounded-2xl border border-stone-800/80 bg-stone-900 shadow-lift">
                    {/* Top bar ala macOS */}
                    <div className="flex items-center gap-3 border-b border-stone-800 bg-stone-900 px-4 py-2.5">
                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="h-3 w-3 rounded-full bg-[#ff5f56]" />
                        <span className="h-3 w-3 rounded-full bg-[#ffbd2e]" />
                        <span className="h-3 w-3 rounded-full bg-[#27c93f]" />
                      </div>
                      <div className="flex h-6 flex-1 items-center rounded-md bg-stone-800/90 px-3 text-[11px] font-medium text-stone-300">
                        <span className="truncate">{step.url}</span>
                      </div>
                    </div>
                    <div className="bg-white">
                      <Image
                        src={step.image}
                        alt={step.imageAlt}
                        width={1280}
                        height={720}
                        unoptimized
                        className="h-auto w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link
            href="/register"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-7 text-base font-bold text-on-primary shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90"
          >
            Coba Gratis Sekarang
            <ArrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
