"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Banknote,
  Building2,
  Check,
  MapPin,
  Phone,
  Plus,
  TrendingUp,
  WashingMachine,
} from "@/components/icons";
import { Badge, Button, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { useBranch } from "@/components/admin/BranchProvider";
import { formatRupiah, type Order } from "@/lib/data";
import { buildRevenue7Days } from "@/lib/revenue";

export function CabangView() {
  const { branch, branches, setBranchId, refreshBranches } = useBranch();
  const [selectedId, setSelectedId] = useState("");
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  const [newName, setNewName] = useState("");
  const [newCode, setNewCode] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newManager, setNewManager] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/orders", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((data: { orders?: Order[] }) => {
        if (active) setAllOrders(data.orders ?? []);
      })
      .catch(() => {
        if (active) setAllOrders([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const selected =
    branches.find((b) => b.id === selectedId) ??
    branches.find((b) => b.id === branch.id) ??
    branches[0] ??
    branch;
  const selectedOrders = allOrders.filter((order) => order.branchId === selected.id);
  const selectedRevenue = buildRevenue7Days(selectedOrders);
  const selectedRevenueToday = selectedRevenue[selectedRevenue.length - 1] ?? 0;

  const totalRevenueToday = branches.reduce((sum, item) => {
    const rev = buildRevenue7Days(allOrders.filter((o) => o.branchId === item.id));
    return sum + (rev[rev.length - 1] ?? 0);
  }, 0);

  const handleAddBranch = async (event: FormEvent) => {
    event.preventDefault();
    setAddError("");
    const cleanName = newName.trim();
    const cleanCode =
      newCode.trim().toUpperCase() ||
      cleanName
        .replace(/[^a-zA-Z0-9]/g, "")
        .slice(0, 3)
        .toUpperCase() ||
      "CBG";

    if (!cleanName) {
      setAddError("Nama cabang wajib diisi.");
      return;
    }

    setAdding(true);
    try {
      const res = await fetch("/api/admin/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          code: cleanCode,
          address: newAddress.trim(),
          manager: newManager.trim(),
          phone: newPhone.trim(),
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setAddError(data.error || "Gagal menambah cabang.");
        return;
      }
      setNewName("");
      setNewCode("");
      setNewAddress("");
      setNewManager("");
      setNewPhone("");
      setShowAdd(false);
      await refreshBranches();
    } catch {
      setAddError("Terjadi kesalahan jaringan.");
    } finally {
      setAdding(false);
    }
  };

  const toggleStatus = async (id: string, currentStatus: "Aktif" | "Tutup Sementara") => {
    const nextStatus = currentStatus === "Aktif" ? "Tutup Sementara" : "Aktif";
    await fetch("/api/admin/branches", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: nextStatus }),
    });
    await refreshBranches();
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Manajemen Cabang"
        description="Kelola jaringan laundry dan ganti cabang aktif kapan saja."
        action={
          <Button onClick={() => setShowAdd((v) => !v)}>
            <Plus />
            {showAdd ? "Tutup Form" : "Tambah Cabang"}
          </Button>
        }
      />

      {showAdd && (
        <Card>
          <CardHeader title="Tambah cabang baru" description="Tersimpan langsung ke database Neon." />
          <CardBody>
            <form onSubmit={handleAddBranch} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama cabang (mis. Cabang Kemang)"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
              />
              <input
                type="text"
                required
                maxLength={5}
                value={newCode}
                onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                placeholder="Kode (mis. KMG)"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm uppercase focus:border-primary focus:outline-none"
              />
              <input
                type="text"
                value={newManager}
                onChange={(e) => setNewManager(e.target.value)}
                placeholder="Penanggung jawab"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
              />
              <input
                type="text"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="Alamat lengkap"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none sm:col-span-2"
              />
              <input
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="No. Telepon"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
              />
              {addError && (
                <p role="alert" className="sm:col-span-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                  {addError}
                </p>
              )}
              <div className="sm:col-span-3">
                <Button type="submit" disabled={adding}>
                  {adding ? "Menyimpan…" : "Simpan Cabang"}
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total cabang",
            value: `${branches.length}`,
            icon: <Building2 />,
            tone: "bg-primary-soft text-primary",
          },
          {
            label: "Cabang aktif",
            value: `${branches.filter((b) => b.status === "Aktif").length}`,
            icon: <Check />,
            tone: "bg-emerald-100 text-emerald-700",
          },
          {
            label: "Total pesanan",
            value: `${allOrders.length}`,
            icon: <WashingMachine />,
            tone: "bg-accent-soft text-accent",
          },
          {
            label: "Omzet hari ini",
            value: formatRupiah(totalRevenueToday),
            icon: <Banknote />,
            tone: "bg-sky-100 text-sky-700",
          },
        ].map((item) => (
          <Card key={item.label}>
            <CardBody className="flex items-center gap-3 p-4">
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.tone}`}>
                {item.icon}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted-foreground">{item.label}</p>
                <p className="truncate font-display text-lg font-extrabold text-foreground">
                  {item.value}
                </p>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-7">
          {branches.map((item) => {
            const isCurrent = item.id === branch.id;
            const isSelected = item.id === selected.id;
            return (
              <Card
                key={item.id}
                className={`cursor-pointer transition-all ${
                  isSelected ? "border-primary ring-2 ring-primary/15" : "hover:border-primary/40"
                }`}
              >
                <CardBody className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-sm font-extrabold text-primary">
                      {item.code}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-extrabold text-foreground">
                          {item.name}
                        </p>
                        {isCurrent && <Badge tone="primary">Aktif di Dashboard</Badge>}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.address || "Alamat belum diisi"}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2">
                    <Badge tone={item.status === "Aktif" ? "success" : "warning"}>
                      {item.status}
                    </Badge>
                    {!isCurrent && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setBranchId(item.id)}
                      >
                        Pakai Cabang
                      </Button>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>

        <Card className="lg:col-span-5">
          <CardHeader
            title={selected.name}
            description={`Kode: ${selected.code}`}
            action={
              <Button
                size="sm"
                variant="outline"
                onClick={() => void toggleStatus(selected.id, selected.status)}
              >
                {selected.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
              </Button>
            }
          />
          <CardBody className="flex flex-col gap-4">
            <div className="flex items-start gap-2.5 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 shrink-0 text-primary" />
              <span>{selected.address || "Alamat belum diatur"}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
              <Phone className="shrink-0 text-primary" />
              <span>{selected.phone || "-"}</span>
            </div>
            <div className="rounded-xl bg-muted p-4">
              <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
                <span>Omzet hari ini</span>
                <TrendingUp className="text-emerald-600" />
              </div>
              <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
                {formatRupiah(selectedRevenueToday)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {selectedOrders.length} total pesanan tercatat di cabang ini.
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
