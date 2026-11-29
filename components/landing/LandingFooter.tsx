import Link from "next/link";
import { WashingMachine } from "@/components/icons";

const FOOTER_LINKS = [
  {
    title: "Produk",
    links: [
      { label: "Fitur", href: "#fitur" },
      { label: "Cara Pakai", href: "#cara-pakai" },
      { label: "Harga", href: "#harga" },
      { label: "FAQ", href: "#faq" },
    ],
  },
  {
    title: "Perusahaan",
    links: [
      { label: "Tentang Kami", href: "#fitur" },
      { label: "Karier", href: "#fitur" },
      { label: "Kontak", href: "#faq" },
    ],
  },
  {
    title: "Bantuan",
    links: [
      { label: "Pusat Bantuan", href: "#cara-pakai" },
      { label: "Dokumentasi", href: "#cara-pakai" },
      { label: "Status Sistem", href: "#faq" },
    ],
  },
];

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto w-full max-w-[80rem] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
                <WashingMachine className="text-xl" />
              </span>
              <span className="font-display text-xl font-extrabold leading-none text-foreground">
                LaundryKu
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              SaaS laundry digital untuk laundry kiloan, satuan, dan jaringan laundry
              multi cabang.
            </p>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.title}>
              <h3 className="font-display text-sm font-extrabold uppercase tracking-wide text-foreground">
                {group.title}
              </h3>
              <ul className="mt-3 flex flex-col gap-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors duration-200 hover:text-primary"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © 2026 LaundryKu. Dibuat untuk para pelaku laundry Indonesia.
          </p>
          <div className="flex gap-5">
            <a href="#faq" className="text-sm text-muted-foreground transition-colors hover:text-primary">
              Kebijakan Privasi
            </a>
            <a href="#faq" className="text-sm text-muted-foreground transition-colors hover:text-primary">
              Syarat &amp; Ketentuan
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
