export type Branch = {
  id: string;
  name: string;
  code: string;
  address: string;
  manager: string;
  phone: string;
  status: "Aktif" | "Tutup Sementara";
};

export type OrderStatus =
  | "Diterima"
  | "Dicuci"
  | "Dikeringkan"
  | "Disetrika"
  | "Siap Diantar"
  | "Selesai";

export type Order = {
  id: string;
  orderCode: string;
  branchId: string;
  customer: string;
  phone: string;
  service: string;
  items: number;
  weightKg: number;
  total: number;
  status: OrderStatus;
  date: string;
  due: string;
  paid: boolean;
};

export type StockCategory = "Detergen" | "Aroma" | "Kemasan" | "Perlengkapan";

export type StockItem = {
  id: string;
  branchId: string;
  name: string;
  category: StockCategory;
  unit: string;
  stock: number;
  min: number;
  price: number;
};

export type ServiceItem = {
  id: string;
  name: string;
  unit: string;
  price: number;
  icon: string;
};

export type CustomerItem = {
  id: string;
  name: string;
  phone: string;
};

export const ORDER_STATUSES: OrderStatus[] = [
  "Diterima",
  "Dicuci",
  "Dikeringkan",
  "Disetrika",
  "Siap Diantar",
  "Selesai",
];

export const ORDER_STATUS_TONE: Record<OrderStatus, string> = {
  Diterima: "bg-sky-100 text-sky-800",
  Dicuci: "bg-indigo-100 text-indigo-800",
  Dikeringkan: "bg-violet-100 text-violet-800",
  Disetrika: "bg-amber-100 text-amber-800",
  "Siap Diantar": "bg-orange-100 text-orange-800",
  Selesai: "bg-emerald-100 text-emerald-800",
};

export const DAY_LABELS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function formatRupiah(value: number): string {
  return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`;
}

export function formatRupiahShort(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)} rb`;
  }
  return `${value}`;
}
