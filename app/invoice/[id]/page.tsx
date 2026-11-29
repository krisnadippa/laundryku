import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Banknote, MapPin, Phone, WashingMachine } from "@/components/icons";
import { PrintInvoiceButton } from "@/components/landing/PrintInvoiceButton";
import { formatRupiah, ORDER_STATUS_TONE, type OrderStatus } from "@/lib/data";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { normalizeWhatsAppPhone } from "@/lib/invoice";

export const metadata: Metadata = {
  title: "Invoice Digital Laundry",
  description: "Rincian invoice resmi dan status pengerjaan laundry.",
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function InvoiceContent({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;

  if (!UUID_PATTERN.test(id) || !isDatabaseConfigured()) {
    notFound();
  }

  const sql = getSql();
  const rows = await sql`
    SELECT
      o.id,
      o.order_code,
      o.customer_name,
      o.customer_phone,
      o.service_name,
      o.items,
      o.weight_kg,
      o.total,
      o.status,
      o.paid,
      o.due_date,
      o.created_at,
      b.name AS branch_name,
      b.address AS branch_address,
      b.phone AS branch_phone,
      u.business_name,
      u.business_address,
      u.admin_phone,
      u.bank_name,
      u.bank_account_number,
      u.bank_account_name,
      u.logo_url,
      u.invoice_notes
    FROM orders o
    JOIN branches b ON o.branch_id = b.id
    JOIN users u ON o.user_id = u.id
    WHERE o.id = ${id}
    LIMIT 1
  `;

  const row = rows[0];
  if (!row) {
    notFound();
  }

  const status = String(row.status) as OrderStatus;
  const paid = Boolean(row.paid);
  const weightKg = Number(row.weight_kg);
  const total = Number(row.total);

  const businessName = String(row.business_name || row.branch_name || "LaundryKu");
  const businessAddress = String(row.business_address || row.branch_address || "");
  const adminPhone = String(row.admin_phone || row.branch_phone || "");
  const logoUrl = String(row.logo_url || "");
  const bankName = String(row.bank_name || "");
  const bankAccountNumber = String(row.bank_account_number || "");
  const bankAccountName = String(row.bank_account_name || "");
  const invoiceNotes = String(row.invoice_notes || "");

  const createdAt = new Date(String(row.created_at)).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const dueDate = new Date(String(row.due_date)).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const adminWaPhone = normalizeWhatsAppPhone(adminPhone);
  const adminWaUrl = adminWaPhone
    ? `https://wa.me/${adminWaPhone}?text=${encodeURIComponent(
        `Halo Admin ${businessName}, saya ingin menanyakan pesanan ${String(row.order_code)}.`,
      )}`
    : "";

  return (
    <>
      <style>{`
        @media print {
          @page { size: A4; margin: 12mm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>

      <article className="mx-auto flex min-h-[265mm] w-full max-w-[210mm] flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-lift print:min-h-[270mm] print:rounded-none print:border-0 print:shadow-none">
        {/* Garis aksen atas */}
        <div className="h-2.5 w-full bg-primary" />

        {/* Header Perusahaan & Judul Invoice */}
        <header className="flex flex-col justify-between gap-6 border-b border-border px-8 py-7 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            {logoUrl ? (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border bg-white p-1.5 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoUrl}
                  alt={`Logo ${businessName}`}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-on-primary shadow-xs">
                <WashingMachine className="text-3xl" />
              </div>
            )}

            <div className="min-w-0">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
                {businessName}
              </h1>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">
                {String(row.branch_name)}
              </p>
              {businessAddress && businessAddress !== "Alamat belum diatur" && (
                <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                  <MapPin className="mt-0.5 shrink-0 text-xs" />
                  <span>{businessAddress}</span>
                </p>
              )}
              {adminPhone && adminPhone !== "-" && (
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone className="shrink-0 text-xs" />
                  <span>Admin: {adminPhone}</span>
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:items-end">
            <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-muted-foreground">
              Invoice Resmi
            </span>
            <p className="mt-0.5 font-display text-3xl font-extrabold text-foreground">
              #{String(row.order_code)}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2 sm:justify-end">
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                  ORDER_STATUS_TONE[status] ?? "bg-muted text-foreground"
                }`}
              >
                {status}
              </span>
              <span
                className={`inline-flex rounded-full px-3 py-1 text-xs font-extrabold ${
                  paid ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                }`}
              >
                {paid ? "LUNAS" : "BELUM LUNAS"}
              </span>
            </div>
          </div>
        </header>

        {/* Informasi Pelanggan & Tanggal */}
        <section className="grid grid-cols-1 gap-6 border-b border-border bg-muted/20 px-8 py-5 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Ditagihkan Kepada
            </p>
            <p className="mt-1 text-base font-extrabold text-foreground">
              {String(row.customer_name)}
            </p>
            {row.customer_phone && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                Telp / WA: {String(row.customer_phone)}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 sm:text-right">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Tanggal Masuk
              </p>
              <p className="mt-1 text-sm font-bold text-foreground">{createdAt}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Estimasi Selesai
              </p>
              <p className="mt-1 text-sm font-bold text-foreground">{dueDate}</p>
            </div>
          </div>
        </section>

        {/* Tabel Rincian Layanan */}
        <section className="flex-1 px-8 py-6">
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3">Deskripsi Layanan</th>
                  <th className="px-4 py-3 text-center">Jumlah / Berat</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border last:border-b-0">
                  <td className="px-4 py-4 font-bold text-foreground">
                    {String(row.service_name)}
                  </td>
                  <td className="px-4 py-4 text-center text-muted-foreground">
                    {Number(row.items)} layanan
                    {weightKg > 0 ? ` · ${weightKg} kg` : ""}
                  </td>
                  <td className="px-4 py-4 text-right font-extrabold text-foreground">
                    {formatRupiah(total)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Ringkasan Total & Pembayaran */}
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-12">
            <div className="sm:col-span-7">
              {(bankName || bankAccountNumber) && (
                <div className="rounded-xl border border-primary/20 bg-primary-soft/25 p-4">
                  <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary">
                    <Banknote />
                    Pembayaran Transfer Bank
                  </p>
                  <div className="mt-2 space-y-0.5 text-sm">
                    {bankName && (
                      <p className="font-extrabold text-foreground">{bankName}</p>
                    )}
                    {bankAccountNumber && (
                      <p className="font-mono text-base font-bold text-foreground">
                        {bankAccountNumber}
                      </p>
                    )}
                    {bankAccountName && (
                      <p className="text-xs text-muted-foreground">
                        a.n. {bankAccountName}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="sm:col-span-5">
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-bold text-foreground">{formatRupiah(total)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-sm font-extrabold text-foreground">Total Tagihan</span>
                  <span className="font-display text-2xl font-extrabold text-primary">
                    {formatRupiah(total)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer 1 Kertas Penuh */}
        <footer className="mt-auto border-t border-border bg-muted/20 px-8 py-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-foreground">
                {invoiceNotes ||
                  "Terima kasih telah mempercayakan cucian Anda kepada kami."}
              </p>
              <p className="text-[11px] text-muted-foreground">
                Invoice digital resmi · {businessName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              {adminWaUrl && (
                <a
                  href={adminWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-xs font-bold text-foreground transition-colors hover:bg-muted"
                >
                  <Phone className="text-xs" />
                  Hubungi Admin
                </a>
              )}
              <PrintInvoiceButton />
            </div>
          </div>
        </footer>
      </article>
    </>
  );
}

export default function PublicInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="min-h-screen bg-background px-4 py-8 print:bg-white print:p-0">
      <Suspense
        fallback={
          <div className="mx-auto h-[265mm] w-full max-w-[210mm] animate-pulse rounded-2xl bg-muted" />
        }
      >
        <InvoiceContent params={params} />
      </Suspense>
    </main>
  );
}
