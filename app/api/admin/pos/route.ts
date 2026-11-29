import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { ensureSchema, ensureTenantDefaults, getSql, isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Tidak terautentikasi." }, { status: 401 });
  }
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "DATABASE_URL belum diatur." }, { status: 503 });
  }

  try {
    await ensureSchema();
    await ensureTenantDefaults(user.id, user.name, user.businessName);
    const sql = getSql();

    const [serviceRows, customerRows] = await Promise.all([
      sql`
        SELECT id, name, unit, price, icon
        FROM services
        WHERE user_id = ${user.id}
        ORDER BY created_at ASC
      `,
      sql`
        SELECT id, name, phone
        FROM customers
        WHERE user_id = ${user.id}
        ORDER BY created_at DESC
      `,
    ]);

    return NextResponse.json({
      services: serviceRows.map((row) => ({
        id: String(row.id),
        name: String(row.name),
        unit: String(row.unit),
        price: Number(row.price),
        icon: String(row.icon),
      })),
      customers: customerRows.map((row) => ({
        id: String(row.id),
        name: String(row.name),
        phone: String(row.phone),
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/pos error:", err);
    return NextResponse.json({ error: "Gagal memuat data kasir POS." }, { status: 500 });
  }
}

export async function POST(request: Request) {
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

  const { branchId, customerName, customerPhone, serviceName, items, weightKg, total, paid } =
    (body ?? {}) as Record<string, unknown>;

  const cleanCustomer = typeof customerName === "string" ? customerName.trim() : "";
  const cleanPhone = typeof customerPhone === "string" ? customerPhone.trim() : "";
  const cleanService = typeof serviceName === "string" ? serviceName.trim() : "";
  const numItems = Math.max(1, Math.round(Number(items) || 1));
  const numWeight = Math.max(0, Number(weightKg) || 0);
  const numTotal = Math.max(0, Math.round(Number(total) || 0));

  if (typeof branchId !== "string" || !branchId || !cleanCustomer || !cleanService) {
    return NextResponse.json(
      { error: "Cabang, pelanggan, dan layanan wajib diisi." },
      { status: 400 },
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();

    // Simpan pelanggan jika belum ada di daftar pelanggan tenant
    const existingCust = await sql`
      SELECT id FROM customers
      WHERE user_id = ${user.id} AND LOWER(name) = LOWER(${cleanCustomer})
      LIMIT 1
    `;
    if (existingCust.length === 0) {
      await sql`
        INSERT INTO customers (user_id, name, phone)
        VALUES (${user.id}, ${cleanCustomer}, ${cleanPhone})
      `;
    }

    const orderCode = `LK-${randomInt(1000, 9999)}`;
    const dueDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

    const inserted = await sql`
      INSERT INTO orders (
        order_code, user_id, branch_id, customer_name, customer_phone,
        service_name, items, weight_kg, total, status, due_date, paid
      )
      VALUES (
        ${orderCode}, ${user.id}, ${branchId}, ${cleanCustomer}, ${cleanPhone},
        ${cleanService}, ${numItems}, ${numWeight}, ${numTotal}, 'Diterima', ${dueDate}, ${Boolean(paid)}
      )
      RETURNING id, order_code
    `;

    return NextResponse.json(
      {
        order: {
          id: String(inserted[0].id),
          orderCode: String(inserted[0].order_code),
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/admin/pos error:", err);
    return NextResponse.json({ error: "Gagal menyimpan transaksi POS." }, { status: 500 });
  }
}
