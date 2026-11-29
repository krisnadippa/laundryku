"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Phone,
  Plus,
  RefreshCw,
  Search,
  WashingMachine,
} from "@/components/icons";
import { Badge, Button, Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { DataTable, SegmentedControl, Td, Th } from "@/components/admin/admin-ui";
import { useBranch } from "@/components/admin/BranchProvider";
import {
  formatRupiah,
  ORDER_STATUSES,
  ORDER_STATUS_TONE,
  type Order,
  type OrderStatus,
} from "@/lib/data";
import { buildWhatsAppReadyUrl } from "@/lib/invoice";

export function LaundryView() {
  const { branch } = useBranch();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadedBranchId, setLoadedBranchId] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | OrderStatus>("Semua");
  const [query, setQuery] = useState("");

  const fetchOrders = useCallback(async () => {
    if (!branch.id) return;
    try {
      const res = await fetch(
        `/api/admin/orders?branchId=${encodeURIComponent(branch.id)}`,
        { cache: "no-store" },
      );
      if (!res.ok) return;
      const data = (await res.json()) as { orders?: Order[] };
      setOrders(data.orders ?? []);
    } finally {
      setLoadedBranchId(branch.id);
    }
  }, [branch.id]);

  useEffect(() => {
    if (!branch.id) return;
    let active = true;
    fetch(`/api/admin/orders?branchId=${encodeURIComponent(branch.id)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : { orders: [] }))
      .then((data: { orders?: Order[] }) => {
        if (active) setOrders(data.orders ?? []);
      })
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
    return orders.filter((order) => {
      const matchStatus = statusFilter === "Semua" || order.status === statusFilter;
      const matchQuery =
        !q ||
        order.orderCode.toLowerCase().includes(q) ||
        order.customer.toLowerCase().includes(q) ||
        order.service.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [orders, statusFilter, query]);

  const statusOptions = useMemo(
    () => [
      { value: "Semua", label: `Semua (${orders.length})` },
      ...ORDER_STATUSES.map((status) => ({
        value: status,
        label: `${status} (${orders.filter((o) => o.status === status).length})`,
      })),
    ],
    [orders],
  );

  const updateStatus = async (order: Order, nextStatus: OrderStatus) => {
    if (order.status === nextStatus) return;
    setOrders((prev) =>
      prev.map((item) => (item.id === order.id ? { ...item, status: nextStatus } : item)),
    );
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id, status: nextStatus }),
    });
  };

  const togglePaid = async (order: Order) => {
    const nextPaid = !order.paid;
    setOrders((prev) =>
      prev.map((item) => (item.id === order.id ? { ...item, paid: nextPaid } : item)),
    );
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id, paid: nextPaid }),
    });
  };

  const totalValue = filtered.reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Manajemen Laundry"
        description={`Pantau antrean cucian dan progres pengerjaan di ${branch.name}.`}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => void fetchOrders()}>
              <RefreshCw />
              Muat Ulang
            </Button>
            <Link
              href="/admin/pos"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-on-primary shadow-soft transition-colors hover:bg-primary/90"
            >
              <Plus />
              Transaksi Baru
            </Link>
          </div>
        }
      />

      <Card>
        <CardHeader
          title={`Antrean (${filtered.length})`}
          description={`Total nilai tersaring: ${formatRupiah(totalValue)}`}
        />
        <CardBody className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="overflow-x-auto pb-1">
              <SegmentedControl
                options={statusOptions}
                value={statusFilter}
                onChange={(val) => setStatusFilter(val as "Semua" | OrderStatus)}
                label="Filter status pesanan"
              />
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari kode, pelanggan, layanan…"
                aria-label="Cari pesanan laundry"
                className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {loading ? (
            <div className="h-40 animate-pulse rounded-xl bg-muted" />
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
              <WashingMachine className="text-3xl text-muted-foreground" />
              <p className="mt-2 text-sm font-bold text-foreground">
                Belum ada pesanan di antrean
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Buat pesanan baru melalui kasir POS Laundry.
              </p>
            </div>
          ) : (
            <DataTable>
              <thead>
                <tr>
                  <Th>Kode</Th>
                  <Th>Pelanggan</Th>
                  <Th>Layanan</Th>
                  <Th>Status</Th>
                  <Th>Pembayaran</Th>
                  <Th className="text-right">Total</Th>
                  <Th className="text-right">Aksi</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-muted/40">
                    <Td className="font-extrabold text-foreground">{order.orderCode}</Td>
                    <Td>
                      <div className="font-bold text-foreground">{order.customer}</div>
                      {order.phone && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="text-[11px]" />
                          {order.phone}
                        </div>
                      )}
                    </Td>
                    <Td>
                      <div className="font-semibold text-foreground">{order.service}</div>
                      <div className="text-xs text-muted-foreground">
                        {order.items} item
                        {order.weightKg > 0 ? ` · ${order.weightKg} kg` : ""}
                      </div>
                    </Td>
                    <Td>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                          ORDER_STATUS_TONE[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                    </Td>
                    <Td>
                      <button
                        type="button"
                        onClick={() => void togglePaid(order)}
                        className="cursor-pointer"
                      >
                        <Badge tone={order.paid ? "success" : "warning"}>
                          {order.paid ? "Lunas" : "Belum Bayar"}
                        </Badge>
                      </button>
                    </Td>
                    <Td className="text-right font-extrabold text-foreground">
                      {formatRupiah(order.total)}
                    </Td>
                    <Td className="text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-2">
                        <select
                          aria-label={`Pilih tahap untuk ${order.orderCode}`}
                          value={order.status}
                          onChange={(e) =>
                            void updateStatus(order, e.target.value as OrderStatus)
                          }
                          className="h-9 cursor-pointer rounded-xl border border-border bg-surface px-2.5 text-xs font-bold text-foreground focus:border-primary focus:outline-none"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        {order.status === "Selesai" ? (
                          <a
                            href={buildWhatsAppReadyUrl({
                              orderId: order.id,
                              orderCode: order.orderCode,
                              branchName: branch.name,
                              customerName: order.customer,
                              customerPhone: order.phone,
                              service: order.service,
                              total: order.total,
                              paid: order.paid,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white shadow-xs transition-colors hover:bg-emerald-700"
                          >
                            Kabari Selesai
                          </a>
                        ) : (
                          <button
                            type="button"
                            disabled
                            title="Ubah tahap ke Selesai terlebih dahulu"
                            className="inline-flex h-9 cursor-not-allowed items-center rounded-xl border border-border bg-muted px-3 text-xs font-bold text-muted-foreground opacity-60"
                          >
                            Kabari Selesai
                          </button>
                        )}
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
