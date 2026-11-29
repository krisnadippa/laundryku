"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Banknote,
  Building2,
  Check,
  MapPin,
  Phone,
  User,
  WashingMachine,
} from "@/components/icons";
import { Button, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";

type SettingsPayload = {
  name: string;
  businessName: string;
  businessAddress: string;
  adminPhone: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  logoUrl: string;
  invoiceNotes: string;
};

export function SettingsView() {
  const [form, setForm] = useState<SettingsPayload>({
    name: "",
    businessName: "",
    businessAddress: "",
    adminPhone: "",
    bankName: "",
    bankAccountNumber: "",
    bankAccountName: "",
    logoUrl: "",
    invoiceNotes: "",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/settings", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { settings?: SettingsPayload } | null) => {
        if (active && data?.settings) {
          setForm(data.settings);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogoFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 600_000) {
      setError("Ukuran logo maksimal 600 KB.");
      return;
    }
    setError("");
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, logoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, onboardingCompleted: true }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Gagal menyimpan pengaturan.");
        return;
      }
      setSaved(true);
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Pengaturan Usaha & Invoice"
        description="Atur nama laundry, logo, alamat, nomor admin, dan rekening transfer yang tampil di link invoice pelanggan."
      />

      {saved && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-card border border-emerald-200 bg-emerald-50 p-4 text-sm font-bold text-emerald-900"
        >
          <Check className="text-lg text-emerald-600" />
          Pengaturan berhasil disimpan ke database Neon. Invoice pelanggan akan langsung menggunakan data terbaru.
        </div>
      )}

      <Card>
        <CardHeader
          title="Identitas & Rekening Invoice"
          description="Jika logo dikosongkan, invoice otomatis menampilkan nama laundry Anda."
        />
        <CardBody>
          {loading ? (
            <div className="h-64 animate-pulse rounded-xl bg-muted" />
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Preview Logo / Nama */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-muted/40 p-4">
                <div className="flex items-center gap-3">
                  {form.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.logoUrl}
                      alt="Logo usaha"
                      className="h-14 w-14 rounded-xl border border-border bg-white object-contain p-1"
                    />
                  ) : (
                    <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary text-on-primary shadow-xs">
                      <WashingMachine className="text-2xl" />
                    </span>
                  )}
                  <div>
                    <p className="font-display text-lg font-extrabold text-foreground">
                      {form.businessName || "Nama Laundry"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {form.logoUrl
                        ? "Menggunakan logo khusus"
                        : "Logo kosong — menampilkan nama laundry otomatis"}
                    </p>
                  </div>
                </div>
                {form.logoUrl && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setForm((prev) => ({ ...prev, logoUrl: "" }))}
                  >
                    Hapus Logo
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="st-owner" className="mb-1.5 block text-sm font-bold text-foreground">
                    Nama Owner
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="st-owner"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="st-biz" className="mb-1.5 block text-sm font-bold text-foreground">
                    Nama Bisnis / Laundry
                  </label>
                  <div className="relative">
                    <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="st-biz"
                      type="text"
                      required
                      value={form.businessName}
                      onChange={(e) => setForm((p) => ({ ...p, businessName: e.target.value }))}
                      className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="st-phone" className="mb-1.5 block text-sm font-bold text-foreground">
                    Nomor WhatsApp Admin
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="st-phone"
                      type="tel"
                      value={form.adminPhone}
                      onChange={(e) => setForm((p) => ({ ...p, adminPhone: e.target.value }))}
                      placeholder="0812-xxxx-xxxx"
                      className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="st-logo" className="mb-1.5 block text-sm font-bold text-foreground">
                    Upload Logo Baru (opsional)
                  </label>
                  <input
                    id="st-logo"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoFile}
                    className="block h-11 w-full cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary-soft file:px-3 file:py-1 file:text-xs file:font-bold file:text-primary"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="st-addr" className="mb-1.5 block text-sm font-bold text-foreground">
                  Alamat Lengkap Usaha
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-3.5 text-muted-foreground" />
                  <textarea
                    id="st-addr"
                    rows={2}
                    value={form.businessAddress}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, businessAddress: e.target.value }))
                    }
                    placeholder="Jl. Merdeka No. 10, Jakarta"
                    className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-muted/30 p-4">
                <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  <Banknote className="text-primary" />
                  Informasi Rekening Pembayaran
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={form.bankName}
                    onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))}
                    placeholder="Nama Bank (BCA / BRI / Mandiri)"
                    className="h-10 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    value={form.bankAccountNumber}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bankAccountNumber: e.target.value }))
                    }
                    placeholder="Nomor Rekening"
                    className="h-10 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    value={form.bankAccountName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bankAccountName: e.target.value }))
                    }
                    placeholder="Atas Nama"
                    className="h-10 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="st-notes" className="mb-1.5 block text-sm font-bold text-foreground">
                  Catatan Kaki Invoice (opsional)
                </label>
                <input
                  id="st-notes"
                  type="text"
                  value={form.invoiceNotes}
                  onChange={(e) => setForm((p) => ({ ...p, invoiceNotes: e.target.value }))}
                  placeholder="Contoh: Barang yang tidak diambil > 30 hari di luar tanggung jawab kami."
                  className="h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">
                  {error}
                </p>
              )}

              <div>
                <Button type="submit" size="lg" disabled={saving}>
                  <Check />
                  {saving ? "Menyimpan…" : "Simpan Pengaturan"}
                </Button>
              </div>
            </form>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
