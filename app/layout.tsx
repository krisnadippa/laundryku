import type { Metadata } from "next";
import { DM_Sans, Nunito } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "LaundryKu — SaaS Laundry Digital",
    template: "%s | LaundryKu",
  },
  description:
    "Kelola laundry multi cabang dalam satu tempat: antrean cucian, POS, stok deterjen, dan laporan cabang.",
  openGraph: {
    title: "LaundryKu — SaaS Laundry Digital",
    description:
      "Kelola laundry multi cabang dalam satu tempat: antrean cucian, POS, stok deterjen, dan laporan cabang.",
    siteName: "LaundryKu",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "LaundryKu — SaaS Laundry Digital",
    description:
      "Kelola laundry multi cabang dalam satu tempat: antrean cucian, POS, stok deterjen, dan laporan cabang.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${nunito.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
