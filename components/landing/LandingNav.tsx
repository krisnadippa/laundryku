"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, WashingMachine, X } from "@/components/icons";

const NAV_LINKS = [
  { href: "#fitur", label: "Fitur" },
  { href: "#cara-pakai", label: "Cara Pakai" },
  { href: "#harga", label: "Harga" },
  { href: "#faq", label: "FAQ" },
];

export function LandingNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border bg-background/90 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-[4.5rem] w-full max-w-[80rem] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-on-primary">
            <WashingMachine className="text-xl" />
          </span>
          <span className="font-display text-xl font-extrabold leading-none text-foreground">
            LaundryKu
          </span>
        </Link>

        <ul className="ml-4 hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-bold text-muted-foreground transition-colors duration-200 hover:bg-primary-soft/60 hover:text-primary"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/login"
            className="hidden h-11 items-center rounded-xl px-4 text-sm font-bold text-foreground transition-colors duration-200 hover:bg-primary-soft/60 sm:inline-flex"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="hidden h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-on-primary shadow-soft transition-colors duration-200 hover:bg-primary/90 sm:inline-flex"
          >
            Coba Gratis
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors hover:bg-muted md:hidden"
          >
            {open ? <X className="text-lg" /> : <Menu className="text-lg" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-border bg-background px-4 pb-4 pt-2 md:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 text-sm font-bold text-muted-foreground transition-colors hover:bg-primary-soft/60 hover:text-primary"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-col gap-2">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="flex h-11 items-center justify-center rounded-xl border border-border text-sm font-bold text-foreground"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="flex h-11 items-center justify-center rounded-xl bg-primary text-sm font-bold text-on-primary"
            >
              Coba Gratis
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
