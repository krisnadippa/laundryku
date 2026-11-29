"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Banknote,
  Building2,
  Check,
  MapPin,
  Phone,
  User,
  WashingMachine,
} from "@/components/icons";
import { Button } from "@/components/ui";
import type { AuthUser } from "@/lib/auth";

export function OnboardingForm({ user }: { user: AuthUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [businessName, setBusinessName] = useState(user.businessName);
  const [businessAddress, setBusinessAddress] = useState("");
  const [adminPhone, setAdminPhone] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccountNumber, setBankAccountNumber] = useState("");
  const [bankAccountName, setBankAccountName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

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
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const submitSettings = async (skip: boolean) => {
    setError("");
    if (!skip && (!name.trim() || !businessName.trim())) {
      setError("Nama owner dan nama bisnis laundry wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim() || user.name,
          businessName: businessName.trim() || user.businessName,
          businessAddress: skip ? "" : businessAddress.trim(),
          adminPhone: skip ? "" : adminPhone.trim(),
          bankName: skip ? "" : bankName.trim(),
          bankAccountNumber: skip ? "" : bankAccountNumber.trim(),
          bankAccountName: skip ? "" : bankAccountName.trim(),
          logoUrl: skip ? "" : logoUrl.trim(),
          onboardingCompleted: true,
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Gagal menyimpan profil usaha.");
        setSubmitting(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitSettings(false);
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      {/* Preview Identitas di Invoice */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-muted/40 p-4">
        <div className="flex items-center gap-3">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="Preview logo usaha"
              className="h-12 w-12 rounded-xl border border-border bg-white object-contain p-1"
            />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-on-primary shadow-xs">
              <WashingMachine className="text-xl" />
            </span>
          )}
          <div>
            <p className="font-display text-base font-extrabold text-foreground">
              {businessName.trim() || "Nama Laundry Anda"}
            </p>
            <p className="text-xs text-muted-foreground">
              {logoUrl
                ? "Logo khusus aktif untuk invoice"
                : "Logo kosong — otomatis menampilkan nama laundry di invoice"}
            </p>
          </div>
        </div>
        {logoUrl && (
          <button
            type="button"
            onClick={() => setLogoUrl("")}
            className="cursor-pointer text-xs font-bold text-red-600 hover:underline"
          >
            Hapus Logo
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ob-owner" className="mb-1.5 block text-sm font-bold text-foreground">
            Nama Owner
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              id="ob-owner"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama pemilik usaha"
              className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ob-biz" className="mb-1.5 block text-sm font-bold text-foreground">
            Nama Bisnis Laundry
          </label>
          <div className="relative">
            <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              id="ob-biz"
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Contoh: Berkah Laundry"
              className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ob-phone" className="mb-1.5 block text-sm font-bold text-foreground">
            No. WhatsApp Admin <span className="text-xs font-normal text-muted-foreground">(opsional)</span>
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              id="ob-phone"
              type="tel"
              value={adminPhone}
              onChange={(e) => setAdminPhone(e.target.value)}
              placeholder="0812-xxxx-xxxx"
              className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ob-logo" className="mb-1.5 block text-sm font-bold text-foreground">
            Logo Usaha <span className="text-xs font-normal text-muted-foreground">(boleh dikosongkan)</span>
          </label>
          <input
            id="ob-logo"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={handleLogoFile}
            className="block h-11 w-full cursor-pointer rounded-xl border border-border bg-surface px-3 py-2 text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary-soft file:px-3 file:py-1 file:text-xs file:font-bold file:text-primary"
          />
        </div>
      </div>

      <div>
        <label htmlFor="ob-addr" className="mb-1.5 block text-sm font-bold text-foreground">
          Alamat Usaha <span className="text-xs font-normal text-muted-foreground">(tampil di invoice)</span>
        </label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3.5 top-3.5 text-muted-foreground" />
          <textarea
            id="ob-addr"
            rows={2}
            value={businessAddress}
            onChange={(e) => setBusinessAddress(e.target.value)}
            placeholder="Jl. Merdeka No. 10, Jakarta"
            className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-3 text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-muted/30 p-4">
        <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          <Banknote className="text-primary" />
          Rekening Pembayaran Invoice (Opsional)
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder="Nama Bank (BCA / BRI)"
            className="h-10 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
          />
          <input
            type="text"
            value={bankAccountNumber}
            onChange={(e) => setBankAccountNumber(e.target.value)}
            placeholder="No. Rekening"
            className="h-10 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
          />
          <input
            type="text"
            value={bankAccountName}
            onChange={(e) => setBankAccountName(e.target.value)}
            placeholder="Atas Nama"
            className="h-10 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" size="lg" className="flex-1" disabled={submitting}>
          <Check />
          {submitting ? "Menyimpan…" : "Simpan & Masuk Dashboard"}
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          disabled={submitting}
          onClick={() => void submitSettings(true)}
        >
          Lewati dulu
        </Button>
      </div>
    </form>
  );
}
