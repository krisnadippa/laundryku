import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { ensureSchema, getSql, isDatabaseConfigured } from "@/lib/db";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/data";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL belum diatur." }, { status: 503 });
  }

  const url = new URL(request.url);
  const branchId = url.searchParams.get("branchId");

  try {
    await ensureSchema();
    const sql = getSql();

    const rows = branchId
      ? await sql`
          SELECT id, order_code, branch_id, customer_name, customer_phone, service_name,
                 items, weight_kg, total, status, due_date, paid, created_at
          FROM orders
          WHERE user_id = ${user.id} AND branch_id = ${branchId}
          ORDER BY created_at DESC
        `
      : await sql`
          SELECT id, order_code, branch_id, customer_name, customer_phone, service_name,
                 items, weight_kg, total, status, due_date, paid, created_at
          FROM orders
          WHERE user_id = ${user.id}
          ORDER BY created_at DESC
        `;

    const orders = rows.map((row) => ({
      id: String(row.id),
      orderCode: String(row.order_code),
      branchId: String(row.branch_id),
      customer: String(row.customer_name),
      phone: String(row.customer_phone),
      service: String(row.service_name),
      items: Number(row.items),
      weightKg: Number(row.weight_kg),
      total: Number(row.total),
      status: String(row.status) as OrderStatus,
      date: new Date(String(row.created_at)).toISOString().slice(0, 10),
      due: new Date(String(row.due_date)).toISOString().slice(0, 10),
      paid: Boolean(row.paid),
    }));

    return NextResponse.json({ orders });
  } catch (err) {
    console.error("GET /api/admin/orders error:", err);
    return NextResponse.json({ error: "Gagal memuat pesanan." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL belum diatur." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format data tidak valid." }, { status: 400 });
  }

  const { id, status, paid } = (body ?? {}) as Record<string, unknown>;
  if (typeof id !== "string" || !id) {
    return NextResponse.json({ error: "ID pesanan wajib diisi." }, { status: 400 });
  }

  try {
    const sql = getSql();
    if (typeof status === "string" && ORDER_STATUSES.includes(status as OrderStatus)) {
      await sql`
        UPDATE orders
        SET status = ${status}
        WHERE id = ${id} AND user_id = ${user.id}
      `;
    }
    if (typeof paid === "boolean") {
      await sql`
        UPDATE orders
        SET paid = ${paid}
        WHERE id = ${id} AND user_id = ${user.id}
      `;
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/admin/orders error:", err);
    return NextResponse.json({ error: "Gagal memperbarui pesanan." }, { status: 500 });
  }
}
