"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Banknote,
  Bike,
  Clock,
  TrendingUp,
  WashingMachine,
} from "@/components/icons";
import { Card, CardBody, CardHeader, PageHeader } from "@/components/ui";
import { StatCard } from "@/components/admin/admin-ui";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { useBranch } from "@/components/admin/BranchProvider";
import {
  formatRupiah,
  ORDER_STATUSES,
  ORDER_STATUS_TONE,
  type Order,
} from "@/lib/data";
import { buildRevenue7Days } from "@/lib/revenue";

export function DashboardView() {
  const { branch, ready } = useBranch();
  const [orders, setOrders] = useState<Order[]>([]);
  const [usedStockCost, setUsedStockCost] = useState(0);
  const [loadedBranchId, setLoadedBranchId] = useState("");

  useEffect(() => {
    if (!branch.id) return;
    let active = true;
    Promise.all([
      fetch(`/api/admin/orders?branchId=${encodeURIComponent(branch.id)}`, {
        cache: "no-store",
      }).then((res) => (res.ok ? res.json() : { orders: [] })),
      fetch(`/api/admin/stock?branchId=${encodeURIComponent(branch.id)}`, {
        cache: "no-store",
      }).then((res) => (res.ok ? res.json() : { summary: { usedCostTotal: 0 } })),
    ])
      .then(
        ([orderData, stockData]: [
          { orders?: Order[] },
          { summary?: { usedCostTotal?: number } },
        ]) => {
          if (!active) return;
          setOrders(orderData.orders ?? []);
          setUsedStockCost(stockData.summary?.usedCostTotal ?? 0);
        },
      )
      .catch(() => {
        if (!active) return;
        setOrders([]);
        setUsedStockCost(0);
      })
      .finally(() => {
        if (active) setLoadedBranchId(branch.id);
      });
    return () => {
      active = false;
    };
  }, [branch.id]);

  const loading = Boolean(branch.id) && loadedBranchId !== branch.id;

  const revenue = buildRevenue7Days(orders);
  const todayRevenue = revenue[revenue.length - 1] ?? 0;
  const yesterdayRevenue = revenue[revenue.length - 2] ?? 0;
  const growth = yesterdayRevenue
    ? Math.round(((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100)
    : 0;

  const totalGrossRevenue = orders.reduce((sum, order) => sum + order.total, 0);
  const netProfit = totalGrossRevenue - usedStockCost;

  const activeOrders = orders.filter((order) => order.status !== "Selesai");
  const readyOrders = orders.filter((order) => order.status === "Siap Diantar");
  const totalKg = orders.reduce((sum, order) => sum + order.weightKg, 0);

  const statusCounts = ORDER_STATUSES.map((status) => ({
    status,
    count: orders.filter((order) => order.status === status).length,
  })).filter((item) => item.count > 0);

  const maxStatus = Math.max(...statusCounts.map((item) => item.count), 1);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={ready ? `Ringkasan ${branch.name}` : "Memuat Dashboard…"}
        description="Data operasional langsung dari database Neon PostgreSQL."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Omzet kotor"
          value={formatRupiah(totalGrossRevenue)}
          icon={<Banknote />}
          tone="primary"
          trend={
            yesterdayRevenue > 0
              ? { value: `${Math.abs(growth)}%`, direction: growth >= 0 ? "up" : "down" }
              : undefined
          }
          hint={`Hari ini: ${formatRupiah(todayRevenue)}`}
        />
        <StatCard
          label="Biaya pemakaian stok"
          value={formatRupiah(usedStockCost)}
          icon={<Clock />}
          tone="accent"
          hint="Dari stok yang dipakai (-1 Pakai)"
        />
        <StatCard
          label="Untung bersih"
          value={formatRupiah(netProfit)}
          icon={<TrendingUp />}
          tone="success"
          hint="Omzet kotor − biaya stok"
        />
        <StatCard
          label="Pesanan aktif"
          value={`${activeOrders.length} pesanan`}
          icon={<WashingMachine />}
          tone="info"
          hint={`${readyOrders.length} siap diantar · ${totalKg.toFixed(1)} kg`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Pendapatan 7 hari terakhir"
            description={`Data ${branch.name} — klik batang untuk melihat nilai.`}
            action={
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                <TrendingUp />
                Real-time DB
              </span>
            }
          />
          <CardBody>
            <RevenueChart data={revenue} label={`Pendapatan ${branch.name} 7 hari terakhir`} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Status antrean"
            description="Distribusi pesanan berdasarkan tahap."
          />
          <CardBody className="flex flex-col gap-3.5">
            {loading ? (
              <div className="h-32 animate-pulse rounded-xl bg-muted" />
            ) : statusCounts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center">
                <p className="text-sm font-bold text-foreground">Belum ada pesanan</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Buat transaksi pertama melalui menu POS Laundry.
                </p>
                <Link
                  href="/admin/pos"
                  className="mt-3 inline-flex h-9 items-center rounded-xl bg-primary px-4 text-xs font-bold text-on-primary"
                >
                  Buka POS Laundry
                </Link>
              </div>
            ) : (
              statusCounts.map((item) => (
                <div key={item.status} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-foreground">{item.status}</span>
                    <span className="text-muted-foreground">{item.count}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all duration-300"
                      style={{ width: `${(item.count / maxStatus) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Pesanan terbaru"
          description={`Antrean aktif di ${branch.name}.`}
          action={
            <Link
              href="/admin/laundry"
              className="text-xs font-bold text-primary hover:underline"
            >
              Lihat semua
            </Link>
          }
        />
        <CardBody>
          {loading ? (
            <div className="h-24 animate-pulse rounded-xl bg-muted" />
          ) : activeOrders.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Belum ada antrean aktif di cabang ini.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {activeOrders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-foreground">
                      {order.orderCode} · {order.customer}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.service} · {order.items} item
                      {order.weightKg > 0 ? ` · ${order.weightKg} kg` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                        ORDER_STATUS_TONE[order.status]
                      }`}
                    >
                      {order.status === "Siap Diantar" && <Bike className="text-xs" />}
                      {order.status}
                    </span>
                    <span className="text-sm font-extrabold text-foreground">
                      {formatRupiah(order.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
