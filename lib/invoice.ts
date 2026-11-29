import { formatRupiah } from "./data";

export type InvoiceData = {
  orderId?: string;
  orderCode: string;
  branchName: string;
  customerName: string;
  customerPhone: string;
  lines: {
    name: string;
    qty: number;
    unit: string;
    price: number;
    subtotal: number;
  }[];
  total: number;
  paid: boolean;
  paymentMethod: string;
  createdAt: string;
};

/**
 * Mengubah nomor HP Indonesia (08xx) ke format internasional (628xx) untuk wa.me.
 */
export function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  if (digits.startsWith("8")) return `62${digits}`;
  return digits;
}

export function buildWhatsAppInvoiceUrl(invoice: InvoiceData): string {
  const itemLines = invoice.lines
    .map(
      (l) =>
        `• ${l.name} (${l.qty} ${l.unit}) = ${formatRupiah(l.subtotal)}`,
    )
    .join("\n");

  const invoiceUrl =
    invoice.orderId && typeof window !== "undefined"
      ? `${window.location.origin}/invoice/${invoice.orderId}`
      : "";

  const message = [
    `*INVOICE LAUNDRY — ${invoice.branchName}*`,
    `Kode Pesanan: *${invoice.orderCode}*`,
    `Tanggal: ${invoice.createdAt}`,
    `Pelanggan: ${invoice.customerName}`,
    "",
    `*Rincian Layanan:*`,
    itemLines,
    "",
    `*Total Tagihan: ${formatRupiah(invoice.total)}*`,
    `Pembayaran: ${invoice.paymentMethod} (${invoice.paid ? "LUNAS" : "BELUM LUNAS"})`,
    ...(invoiceUrl ? ["", `Lihat & download invoice PDF:`, invoiceUrl] : []),
    "",
    `Terima kasih telah menggunakan layanan kami!`,
  ].join("\n");

  const normalizedPhone = normalizeWhatsAppPhone(invoice.customerPhone);
  const base = normalizedPhone
    ? `https://wa.me/${normalizedPhone}`
    : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildWhatsAppReadyUrl(input: {
  orderId: string;
  orderCode: string;
  branchName: string;
  customerName: string;
  customerPhone: string;
  service: string;
  total: number;
  paid: boolean;
}): string {
  const invoiceUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/invoice/${input.orderId}`
      : "";

  const paymentLine = input.paid
    ? "Status Pembayaran: *LUNAS*"
    : `Status Pembayaran: *BELUM LUNAS* — Total yang harus dibayar: *${formatRupiah(input.total)}*`;

  const message = [
    `Halo *${input.customerName}*,`,
    `Cucian Anda di *${input.branchName}* (Kode: *${input.orderCode}*) sudah *SELESAI* dan sudah bisa diambil.`,
    "",
    `Layanan: ${input.service}`,
    paymentLine,
    ...(invoiceUrl ? ["", `Link Invoice Digital:`, invoiceUrl] : []),
    "",
    `Terima kasih!`,
  ].join("\n");

  const normalizedPhone = normalizeWhatsAppPhone(input.customerPhone);
  const base = normalizedPhone
    ? `https://wa.me/${normalizedPhone}`
    : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Membuka jendela cetak/simpan PDF yang rapi untuk invoice pesanan.
 */
export function openPrintableInvoicePdf(invoice: InvoiceData): void {
  const win = window.open("", "_blank", "width=460,height=680");
  if (!win) return;

  const rowsHtml = invoice.lines
    .map(
      (l) => `
      <tr>
        <td style="padding:6px 0;border-bottom:1px dashed #e5e7eb;">
          <div style="font-weight:700;">${escapeHtml(l.name)}</div>
          <div style="font-size:11px;color:#6b7280;">${l.qty} ${escapeHtml(l.unit)} × ${escapeHtml(formatRupiah(l.price))}</div>
        </td>
        <td style="padding:6px 0;border-bottom:1px dashed #e5e7eb;text-align:right;font-weight:700;">
          ${escapeHtml(formatRupiah(l.subtotal))}
        </td>
      </tr>`,
    )
    .join("");

  win.document.write(`<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(invoice.orderCode)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #1c1917; margin: 24px; }
    .box { max-width: 380px; margin: 0 auto; }
    h1 { font-size: 18px; margin: 0 0 4px; }
    .muted { color: #57534e; font-size: 12px; margin: 0; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
    .total { display: flex; justify-content: space-between; font-size: 16px; font-weight: 800; padding-top: 10px; border-top: 2px solid #1c1917; }
    .badge { display: inline-block; margin-top: 8px; padding: 3px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: ${invoice.paid ? "#dcfce7" : "#fef3c7"}; color: ${invoice.paid ? "#166534" : "#92400e"}; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
  <div class="box">
    <h1>${escapeHtml(invoice.branchName)}</h1>
    <p class="muted">Invoice Resmi · ${escapeHtml(invoice.createdAt)}</p>
    <hr style="border:none;border-top:1px solid #e7e5e4;margin:12px 0;" />
    <p style="font-size:13px;margin:0 0 4px;"><strong>Kode:</strong> ${escapeHtml(invoice.orderCode)}</p>
    <p style="font-size:13px;margin:0 0 4px;"><strong>Pelanggan:</strong> ${escapeHtml(invoice.customerName)}</p>
    ${invoice.customerPhone ? `<p style="font-size:13px;margin:0;"><strong>HP:</strong> ${escapeHtml(invoice.customerPhone)}</p>` : ""}
    <table><tbody>${rowsHtml}</tbody></table>
    <div class="total">
      <span>Total</span>
      <span>${escapeHtml(formatRupiah(invoice.total))}</span>
    </div>
    <span class="badge">${escapeHtml(invoice.paymentMethod)} · ${invoice.paid ? "LUNAS" : "BELUM LUNAS"}</span>
    <p class="muted" style="margin-top:18px;text-align:center;">Terima kasih telah menggunakan layanan kami.</p>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}
