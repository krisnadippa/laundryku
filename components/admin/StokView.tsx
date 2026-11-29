"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertTriangle, Package, Plus, Search } from "@/components/icons";
import { Badge, Button, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { DataTable, SegmentedControl, Td, Th } from "@/components/admin/admin-ui";
import { useBranch } from "@/components/admin/BranchProvider";
import { formatRupiah, type StockCategory, type StockItem } from "@/lib/data";

const CATEGORIES = ["Semua", "Detergen", "Aroma", "Kemasan", "Perlengkapan"] as const;

export function StokView() {
  const { branch } = useBranch();
  const [items, setItems] = useState<StockItem[]>([]);
  const [usedCostTotal, setUsedCostTotal] = useState(0);
  const [restockCostTotal, setRestockCostTotal] = useState(0);
  const [loadedBranchId, setLoadedBranchId] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Semua");
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<StockCategory>("Detergen");
  const [newUnit, setNewUnit] = useState("botol");
  const [newStock, setNewStock] = useState("10");
  const [newMin, setNewMin] = useState("5");
  const [newPrice, setNewPrice] = useState("35000");

  const fetchStock = useCallback(async () => {
    if (!branch.id) return;
    try {
      const res = await fetch(
        `/api/admin/stock?branchId=${encodeURIComponent(branch.id)}`,
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        items?: StockItem[];
        summary?: { usedCostTotal: number; restockCostTotal: number };
      };
      setItems(data.items ?? []);
      setUsedCostTotal(data.summary?.usedCostTotal ?? 0);
      setRestockCostTotal(data.summary?.restockCostTotal ?? 0);
    } finally {
      setLoadedBranchId(branch.id);
    }
  }, [branch.id]);

  useEffect(() => {
    if (!branch.id) return;
    let active = true;
    fetch(`/api/admin/stock?branchId=${encodeURIComponent(branch.id)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then(
        (data: {
          items?: StockItem[];
          summary?: { usedCostTotal: number; restockCostTotal: number };
        }) => {
          if (!active) return;
          setItems(data.items ?? []);
          setUsedCostTotal(data.summary?.usedCostTotal ?? 0);
          setRestockCostTotal(data.summary?.restockCostTotal ?? 0);
        },
      )
      .finally(() => {
        if (active) setLoadedBranchId(branch.id);
      });
    return () => {
      active = false;
    };
  }, [branch.id]);

  const loading = Boolean(branch.id) && loadedBranchId !== branch.id;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchCat = category === "Semua" || item.category === category;
      const matchQuery = !q || item.name.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [items, category, query]);

  const lowStockCount = items.filter((item) => item.stock <= item.min).length;

  const adjustStock = async (id: string, delta: number) => {
    const target = items.find((item) => item.id === id);
    if (!target) return;
    const nextStock = Math.max(0, target.stock + delta);
    const actualDelta = nextStock - target.stock;
    if (actualDelta === 0) return;

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, stock: nextStock } : item)),
    );
    const costDelta = Math.abs(actualDelta) * target.price;
    if (actualDelta < 0) {
      setUsedCostTotal((prev) => prev + costDelta);
    } else {
      setRestockCostTotal((prev) => prev + costDelta);
    }

    await fetch("/api/admin/stock", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, delta }),
    });
  };

  const handleAddItem = async (event: FormEvent) => {
    event.preventDefault();
    if (!branch.id || !newName.trim()) return;
    const res = await fetch("/api/admin/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        branchId: branch.id,
        name: newName.trim(),
        category: newCategory,
        unit: newUnit.trim() || "pcs",
        stock: Number(newStock) || 0,
        min: Number(newMin) || 5,
        price: Number(newPrice) || 0,
      }),
    });
    if (res.ok) {
      setNewName("");
      setShowForm(false);
      await fetchStock();
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Manajemen Stok"
        description={`Pantau persediaan deterjen, pewangi, dan kemasan di ${branch.name}.`}
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus />
            {showForm ? "Tutup Form" : "Tambah Barang"}
          </Button>
        }
      />

      {showForm && (
        <Card>
          <CardHeader title="Tambah barang stok baru" description={`Untuk ${branch.name}`} />
          <CardBody>
            <form onSubmit={handleAddItem} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama barang (mis. Deterjen Cair)"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as StockCategory)}
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
              >
                <option value="Detergen">Detergen</option>
                <option value="Aroma">Aroma</option>
                <option value="Kemasan">Kemasan</option>
                <option value="Perlengkapan">Perlengkapan</option>
              </select>
              <input
                type="text"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                placeholder="Satuan (botol, liter, pak)"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
              />
              <input
                type="number"
                min="0"
                value={newStock}
                onChange={(e) => setNewStock(e.target.value)}
                placeholder="Stok awal"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
              />
              <input
                type="number"
                min="0"
                value={newMin}
                onChange={(e) => setNewMin(e.target.value)}
                placeholder="Batas minimum"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
              />
              <input
                type="number"
                min="0"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Harga satuan (Rp)"
                className="h-11 rounded-xl border border-border bg-surface px-3 text-sm focus:border-primary focus:outline-none"
              />
              <div className="sm:col-span-3">
                <Button type="submit">Simpan ke Database</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {lowStockCount > 0 && (
        <div className="flex items-center gap-3 rounded-card border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <AlertTriangle className="shrink-0 text-amber-600" />
          <p className="text-sm font-bold">
            {lowStockCount} item stok berada di bawah batas minimum dan perlu segera diisi ulang.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardBody className="p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Total Biaya Pemakaian Stok
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {formatRupiah(usedCostTotal)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Otomatis dihitung dari stok yang dipakai (-1 Pakai) &amp; masuk ke hitungan Untung Bersih.
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Total Belanja Restock
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-foreground">
              {formatRupiah(restockCostTotal)}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Total nilai penambahan stok (+1 Restock) di cabang ini.
            </p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title={`Daftar Stok (${filtered.length})`} />
        <CardBody className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="overflow-x-auto pb-1">
              <SegmentedControl
                options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                value={category}
                onChange={(val) => setCategory(val as (typeof CATEGORIES)[number])}
                label="Filter kategori stok"
              />
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari barang stok…"
                className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <div className="h-36 animate-pulse rounded-xl bg-muted" />
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
              <Package className="text-3xl text-muted-foreground" />
              <p className="mt-2 text-sm font-bold text-foreground">Belum ada data stok</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Klik tombol &ldquo;Tambah Barang&rdquo; untuk mulai mencatat stok cabang ini.
              </p>
            </div>
          ) : (
            <DataTable>
              <thead>
                <tr>
                  <Th>Nama Barang</Th>
                  <Th>Kategori</Th>
                  <Th>Sisa Stok</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Harga Satuan</Th>
                  <Th className="text-right">Sesuaikan</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => {
                  const isLow = item.stock <= item.min;
                  return (
                    <tr key={item.id} className="hover:bg-muted/40">
                      <Td className="font-bold text-foreground">{item.name}</Td>
                      <Td>{item.category}</Td>
                      <Td className="font-extrabold">
                        {item.stock} {item.unit}
                      </Td>
                      <Td>
                        <Badge tone={isLow ? "warning" : "success"}>
                          {isLow ? "Menipis" : "Aman"}
                        </Badge>
                      </Td>
                      <Td className="text-right font-semibold">
                        {formatRupiah(item.price)}
                      </Td>
                      <Td className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void adjustStock(item.id, -1)}
                          >
                            -1 Pakai
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void adjustStock(item.id, 1)}
                          >
                            +1 Restock
                          </Button>
                        </div>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </DataTable>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
