"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Banknote as CashIcon,
  Check,
  Minus,
  Package,
  Plus,
  Printer,
  Scale,
  ShoppingCart,
  Sparkles,
  Trash2,
  User,
  Wallet,
} from "@/components/icons";
import { Badge, Button, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { useBranch } from "@/components/admin/BranchProvider";
import { formatRupiah, type CustomerItem, type ServiceItem } from "@/lib/data";
import {
  buildWhatsAppInvoiceUrl,
  openPrintableInvoicePdf,
  type InvoiceData,
} from "@/lib/invoice";

type CartLine = {
  serviceId: string;
  qty: number;
  custom?: { name: string; price: number; unit: string };
};

const SERVICE_ICONS: Record<string, ReactNode> = {
  shirt: <Package />,
  scale: <Scale />,
  package: <Package />,
  iron: <Sparkles />,
  sparkles: <Sparkles />,
};

export function PosView() {
  const { branch } = useBranch();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerMode, setCustomerMode] = useState<"existing" | "new">("new");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [paid, setPaid] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<"Tunai" | "QRIS" | "Transfer">("QRIS");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [savedInvoice, setSavedInvoice] = useState<InvoiceData | null>(null);

  const [customName, setCustomName] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [customUnit, setCustomUnit] = useState("pcs");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/pos", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { services: [], customers: [] }))
      .then((data: { services?: ServiceItem[]; customers?: CustomerItem[] }) => {
        if (!active) return;
        const svc = data.services ?? [];
        const cust = data.customers ?? [];
        setServices(svc);
        setCustomers(cust);
        if (cust.length > 0) {
          setCustomerMode("existing");
          setSelectedCustomerId(cust[0].id);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const lines = useMemo(
    () =>
      cart
        .map((line) => {
          const service = line.custom
            ? {
                id: line.serviceId,
                name: line.custom.name,
                price: line.custom.price,
                unit: line.custom.unit,
                icon: "sparkles",
              }
            : services.find((s) => s.id === line.serviceId);
          if (!service) return null;
          const subtotal = Math.round(service.price * line.qty);
          return { ...line, service, subtotal };
        })
        .filter((line): line is NonNullable<typeof line> => line !== null),
    [cart, services],
  );

  const subtotal = lines.reduce((sum, line) => sum + line.subtotal, 0);
  const totalItems = lines.length;
  const totalWeightKg = lines.reduce(
    (sum, line) => (line.service.unit === "kg" ? sum + line.qty : sum),
    0,
  );

  const addService = (serviceId: string) => {
    setSavedInvoice(null);
    setCart((prev) => {
      const existing = prev.find((l) => l.serviceId === serviceId);
      if (existing) {
        return prev.map((l) =>
          l.serviceId === serviceId ? { ...l, qty: Number((l.qty + 1).toFixed(2)) } : l,
        );
      }
      return [...prev, { serviceId, qty: 1 }];
    });
  };

  const addCustomService = () => {
    setError("");
    setSavedInvoice(null);
    const cleanName = customName.trim();
    const numericPrice = Math.max(0, Math.round(Number(customPrice) || 0));
    if (!cleanName) {
      setError("Nama layanan custom wajib diisi (mis. Cuci Spring Bed).");
      return;
    }
    if (numericPrice <= 0) {
      setError("Harga layanan custom harus lebih dari 0.");
      return;
    }
    const id = `custom-${Date.now()}`;
    setCart((prev) => [
      ...prev,
      {
        serviceId: id,
        qty: 1,
        custom: {
          name: cleanName,
          price: numericPrice,
          unit: customUnit.trim() || "pcs",
        },
      },
    ]);
    setCustomName("");
    setCustomPrice("");
  };

  const setExactQty = (serviceId: string, rawValue: string) => {
    const parsed = Number.parseFloat(rawValue);
    if (Number.isNaN(parsed) || parsed < 0) {
      setCart((prev) => prev.map((l) => (l.serviceId === serviceId ? { ...l, qty: 0 } : l)));
      return;
    }
    setCart((prev) =>
      prev.map((l) =>
        l.serviceId === serviceId ? { ...l, qty: Number(parsed.toFixed(2)) } : l,
      ),
    );
  };

  const updateQty = (serviceId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) =>
          l.serviceId === serviceId
            ? { ...l, qty: Number((l.qty + delta).toFixed(2)) }
            : l,
        )
        .filter((l) => l.qty > 0),
    );
  };

  const removeLine = (serviceId: string) => {
    setCart((prev) => prev.filter((l) => l.serviceId !== serviceId));
  };

  const handleSubmit = async () => {
    setError("");
    setSavedInvoice(null);

    if (!branch.id) {
      setError("Cabang belum siap.");
      return;
    }
    const validLines = lines.filter((l) => l.qty > 0);
    if (validLines.length === 0) {
      setError("Pilih minimal satu layanan dengan jumlah/berat lebih dari 0.");
      return;
    }

    const pickedCustomer = customers.find((c) => c.id === selectedCustomerId);
    const customerName =
      customerMode === "existing" && pickedCustomer
        ? pickedCustomer.name
        : newCustomerName.trim();
    const customerPhone =
      customerMode === "existing" && pickedCustomer
        ? pickedCustomer.phone
        : newCustomerPhone.trim();

    if (!customerName) {
      setError("Nama pelanggan wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const serviceSummary = validLines
        .map((l) => `${l.service.name} (${l.qty} ${l.service.unit})`)
        .join(", ");
      const res = await fetch("/api/admin/pos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId: branch.id,
          customerName,
          customerPhone,
          serviceName: serviceSummary,
          items: validLines.length,
          weightKg: Number(totalWeightKg.toFixed(2)),
          total: subtotal,
          paid,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        order?: { id: string; orderCode: string };
      };
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan transaksi.");
        return;
      }

      const invoice: InvoiceData = {
        orderId: data.order?.id,
        orderCode: data.order?.orderCode ?? "LK-0000",
        branchName: branch.name,
        customerName,
        customerPhone,
        lines: validLines.map((l) => ({
          name: l.service.name,
          qty: l.qty,
          unit: l.service.unit,
          price: l.service.price,
          subtotal: l.subtotal,
        })),
        total: subtotal,
        paid,
        paymentMethod,
        createdAt: new Date().toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      };

      setSavedInvoice(invoice);
      setCart([]);
      setNewCustomerName("");
      setNewCustomerPhone("");

      const refreshed = await fetch("/api/admin/pos", { cache: "no-store" });
      if (refreshed.ok) {
        const refreshedData = (await refreshed.json()) as { customers?: CustomerItem[] };
        setCustomers(refreshedData.customers ?? []);
      }
    } catch {
      setError("Terjadi kesalahan jaringan saat menyimpan transaksi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="POS Laundry"
        description={`Catat transaksi masuk untuk ${branch.name}. Berat kiloan dapat diketik desimal (mis. 3.5 kg).`}
      />

      {savedInvoice && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-card border border-emerald-200 bg-emerald-50 p-4 text-emerald-950 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <Check className="mt-0.5 shrink-0 text-lg text-emerald-600" />
            <div>
              <p className="text-sm font-extrabold">
                Pesanan {savedInvoice.orderCode} berhasil disimpan!
              </p>
              <p className="text-xs text-emerald-800">
                {savedInvoice.customerName} · {formatRupiah(savedInvoice.total)} · Pilih
                tindakan invoice di samping.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => openPrintableInvoicePdf(savedInvoice)}
            >
              <Printer />
              Simpan / Cetak PDF
            </Button>
            <a
              href={buildWhatsAppInvoiceUrl(savedInvoice)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
            >
              <ArrowRight className="text-xs" />
              Kirim ke WhatsApp
            </a>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setSavedInvoice(null)}
            >
              Simpan Saja
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Kiri: Daftar Layanan & Pelanggan */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Card>
            <CardHeader
              title="Pilih layanan"
              description="Klik layanan untuk menambahkan ke keranjang transaksi."
            />
            <CardBody>
              {loading ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="h-20 animate-pulse rounded-xl bg-muted" />
                  <div className="h-20 animate-pulse rounded-xl bg-muted" />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {services.map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => addService(service.id)}
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3.5 text-left transition-all hover:border-primary/40 hover:bg-primary-soft/30"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                          {SERVICE_ICONS[service.icon] ?? <Package />}
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-foreground">{service.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatRupiah(service.price)} / {service.unit}
                          </p>
                        </div>
                      </div>
                      <Plus className="shrink-0 text-primary" />
                    </button>
                  ))}
                </div>
              )}

              {/* Layanan Custom (Spring Bed, Karpet, dll) */}
              <div className="mt-5 rounded-2xl border border-dashed border-primary/35 bg-primary-soft/20 p-4">
                <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wide text-primary">
                  + Layanan Custom (Spring Bed, Karpet, dll)
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Nama item (mis. Spring Bed King)"
                    className="h-10 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none sm:col-span-5"
                  />
                  <input
                    type="number"
                    min="0"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    placeholder="Harga (Rp)"
                    className="h-10 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none sm:col-span-3"
                  />
                  <select
                    aria-label="Satuan layanan custom"
                    value={customUnit}
                    onChange={(e) => setCustomUnit(e.target.value)}
                    className="h-10 rounded-xl border border-border bg-surface px-2.5 text-sm focus:border-primary focus:outline-none sm:col-span-2"
                  >
                    <option value="pcs">pcs</option>
                    <option value="kg">kg</option>
                    <option value="set">set</option>
                    <option value="m²">m²</option>
                  </select>
                  <Button
                    type="button"
                    size="sm"
                    onClick={addCustomService}
                    className="h-10 sm:col-span-2"
                  >
                    Tambah
                  </Button>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Data pelanggan" description="Pilih pelanggan lama atau input baru." />
            <CardBody className="flex flex-col gap-4">
              {customers.length > 0 && (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={customerMode === "existing" ? "primary" : "outline"}
                    onClick={() => setCustomerMode("existing")}
                  >
                    Pelanggan Terdaftar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={customerMode === "new" ? "primary" : "outline"}
                    onClick={() => setCustomerMode("new")}
                  >
                    Pelanggan Baru
                  </Button>
                </div>
              )}

              {customerMode === "existing" && customers.length > 0 ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {customers.map((c) => {
                    const selected = c.id === selectedCustomerId;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCustomerId(c.id)}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                          selected
                            ? "border-primary bg-primary-soft/40"
                            : "border-border hover:bg-muted/50"
                        }`}
                      >
                        <User className="shrink-0 text-primary" />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-foreground">{c.name}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {c.phone || "Tanpa nomor"}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="pos-cust-name" className="mb-1 block text-xs font-bold text-foreground">
                      Nama pelanggan
                    </label>
                    <input
                      id="pos-cust-name"
                      type="text"
                      value={newCustomerName}
                      onChange={(e) => setNewCustomerName(e.target.value)}
                      placeholder="Contoh: Ibu Rina"
                      className="h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="pos-cust-phone" className="mb-1 block text-xs font-bold text-foreground">
                      No. WhatsApp / HP
                    </label>
                    <input
                      id="pos-cust-phone"
                      type="tel"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Kanan: Keranjang & Pembayaran */}
        <div className="lg:col-span-5">
          <Card className="sticky top-20">
            <CardHeader
              title="Ringkasan transaksi"
              description={`${totalItems} layanan · ${totalWeightKg > 0 ? `${totalWeightKg.toFixed(2).replace(/\.?0+$/, "")} kg` : "satuan"}`}
              action={<ShoppingCart className="text-primary" />}
            />
            <CardBody className="flex flex-col gap-4">
              {lines.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
                  Belum ada layanan di keranjang.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {lines.map((line) => (
                    <div
                      key={line.serviceId}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-foreground">
                          {line.service.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatRupiah(line.service.price)} / {line.service.unit} ·{" "}
                          <strong className="text-foreground">{formatRupiah(line.subtotal)}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Kurangi ${line.service.name}`}
                          onClick={() => updateQty(line.serviceId, line.service.unit === "kg" ? -0.5 : -1)}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border hover:bg-muted"
                        >
                          <Minus className="text-xs" />
                        </button>
                        <input
                          type="number"
                          min="0"
                          step={line.service.unit === "kg" ? "0.1" : "1"}
                          aria-label={`Jumlah ${line.service.name} (${line.service.unit})`}
                          value={line.qty}
                          onChange={(e) => setExactQty(line.serviceId, e.target.value)}
                          className="h-8 w-16 rounded-lg border border-border bg-surface px-1.5 text-center text-sm font-bold focus:border-primary focus:outline-none"
                        />
                        <span className="text-xs font-semibold text-muted-foreground">
                          {line.service.unit}
                        </span>
                        <button
                          type="button"
                          aria-label={`Tambah ${line.service.name}`}
                          onClick={() => updateQty(line.serviceId, line.service.unit === "kg" ? 0.5 : 1)}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border hover:bg-muted"
                        >
                          <Plus className="text-xs" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Hapus ${line.service.name}`}
                          onClick={() => removeLine(line.serviceId)}
                          className="ml-0.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="text-sm" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2 border-t border-border pt-3">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Metode pembayaran
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["QRIS", "Tunai", "Transfer"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-colors ${
                        paymentMethod === method
                          ? "border-primary bg-primary-soft text-primary"
                          : "border-border bg-surface text-foreground hover:bg-muted"
                      }`}
                    >
                      {method === "Tunai" ? <CashIcon /> : <Wallet />}
                      {method}
                    </button>
                  ))}
                </div>
                <label className="mt-1 flex cursor-pointer items-center gap-2 text-xs font-bold text-foreground">
                  <input
                    type="checkbox"
                    checked={paid}
                    onChange={(e) => setPaid(e.target.checked)}
                    className="h-4 w-4 rounded border-border text-primary"
                  />
                  Sudah dibayar lunas sekarang
                </label>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="text-sm font-bold text-muted-foreground">Total Tagihan</span>
                <span className="font-display text-2xl font-extrabold text-foreground">
                  {formatRupiah(subtotal)}
                </span>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                  {error}
                </p>
              )}

              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={submitting || lines.length === 0}
                onClick={() => void handleSubmit()}
              >
                <Check />
                {submitting ? "Menyimpan ke Database…" : "Simpan Transaksi"}
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
