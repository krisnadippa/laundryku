import type { Order } from "./data";

/**
 * Menghitung array pendapatan 7 hari terakhir (urut dari 6 hari lalu sampai hari ini)
 * berdasarkan daftar pesanan nyata dari Neon PostgreSQL.
 */
export function buildRevenue7Days(orders: Order[]): number[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const buckets = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - idx));
    return d.toISOString().slice(0, 10);
  });

  const totalsByDate = new Map<string, number>();
  for (const order of orders) {
    totalsByDate.set(order.date, (totalsByDate.get(order.date) ?? 0) + order.total);
  }

  return buckets.map((dateStr) => totalsByDate.get(dateStr) ?? 0);
}
