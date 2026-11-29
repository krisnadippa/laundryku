import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-server";
import { ensureSchema, getSql, isDatabaseConfigured } from "@/lib/db";
import type { StockCategory } from "@/lib/data";

const VALID_CATEGORIES: StockCategory[] = ["Detergen", "Aroma", "Kemasan", "Perlengkapan"];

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
          SELECT id, branch_id, name, category, unit, stock, min_stock, price
          FROM stock_items
          WHERE user_id = ${user.id} AND branch_id = ${branchId}
          ORDER BY created_at DESC
        `
      : await sql`
          SELECT id, branch_id, name, category, unit, stock, min_stock, price
          FROM stock_items
          WHERE user_id = ${user.id}
          ORDER BY created_at DESC
        `;

    const items = rows.map((row) => ({
      id: String(row.id),
      branchId: String(row.branch_id),
      name: String(row.name),
      category: String(row.category) as StockCategory,
      unit: String(row.unit),
      stock: Number(row.stock),
      min: Number(row.min_stock),
      price: Number(row.price),
    }));

    const movementRows = branchId
      ? await sql`
          SELECT
            COALESCE(SUM(CASE WHEN type = 'OUT' THEN total_cost ELSE 0 END), 0) AS used_cost,
            COALESCE(SUM(CASE WHEN type = 'IN' THEN total_cost ELSE 0 END), 0) AS restock_cost
          FROM stock_movements
          WHERE user_id = ${user.id} AND branch_id = ${branchId}
        `
      : await sql`
          SELECT
            COALESCE(SUM(CASE WHEN type = 'OUT' THEN total_cost ELSE 0 END), 0) AS used_cost,
            COALESCE(SUM(CASE WHEN type = 'IN' THEN total_cost ELSE 0 END), 0) AS restock_cost
          FROM stock_movements
          WHERE user_id = ${user.id}
        `;

    return NextResponse.json({
      items,
      summary: {
        usedCostTotal: Number(movementRows[0]?.used_cost ?? 0),
        restockCostTotal: Number(movementRows[0]?.restock_cost ?? 0),
      },
    });
  } catch (err) {
    console.error("GET /api/admin/stock error:", err);
    return NextResponse.json({ error: "Gagal memuat stok." }, { status: 500 });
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

  const { branchId, name, category, unit, stock, min, price } = (body ?? {}) as Record<
    string,
    unknown
  >;

  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanUnit = typeof unit === "string" ? unit.trim() : "pcs";
  const cleanCategory = VALID_CATEGORIES.includes(category as StockCategory)
    ? (category as StockCategory)
    : "Detergen";
  const numStock = Math.max(0, Math.round(Number(stock) || 0));
  const numMin = Math.max(0, Math.round(Number(min) || 5));
  const numPrice = Math.max(0, Math.round(Number(price) || 0));

  if (typeof branchId !== "string" || !branchId || !cleanName) {
    return NextResponse.json(
      { error: "Cabang dan nama barang stok wajib diisi." },
      { status: 400 },
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO stock_items (user_id, branch_id, name, category, unit, stock, min_stock, price)
      VALUES (${user.id}, ${branchId}, ${cleanName}, ${cleanCategory}, ${cleanUnit}, ${numStock}, ${numMin}, ${numPrice})
      RETURNING id, branch_id, name, category, unit, stock, min_stock, price
    `;
    const row = rows[0];
    return NextResponse.json(
      {
        item: {
          id: String(row.id),
          branchId: String(row.branch_id),
          name: String(row.name),
          category: String(row.category),
          unit: String(row.unit),
          stock: Number(row.stock),
          min: Number(row.min_stock),
          price: Number(row.price),
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/admin/stock error:", err);
    return NextResponse.json({ error: "Gagal menambah item stok." }, { status: 500 });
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

  const { id, delta } = (body ?? {}) as Record<string, unknown>;
  const step = Math.round(Number(delta) || 0);
  if (typeof id !== "string" || !id || step === 0) {
    return NextResponse.json({ error: "Data perubahan stok tidak valid." }, { status: 400 });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const existing = await sql`
      SELECT id, branch_id, stock, price
      FROM stock_items
      WHERE id = ${id} AND user_id = ${user.id}
      LIMIT 1
    `;
    if (existing.length === 0) {
      return NextResponse.json({ error: "Barang tidak ditemukan." }, { status: 404 });
    }

    const item = existing[0];
    const currentStock = Number(item.stock);
    const unitPrice = Number(item.price);
    const nextStock = Math.max(0, currentStock + step);
    const actualDelta = nextStock - currentStock;

    await sql`
      UPDATE stock_items
      SET stock = ${nextStock}
      WHERE id = ${id} AND user_id = ${user.id}
    `;

    if (actualDelta !== 0) {
      const moveType = actualDelta > 0 ? "IN" : "OUT";
      const qty = Math.abs(actualDelta);
      const totalCost = qty * unitPrice;
      await sql`
        INSERT INTO stock_movements (user_id, branch_id, stock_item_id, type, qty, unit_price, total_cost)
        VALUES (${user.id}, ${String(item.branch_id)}, ${id}, ${moveType}, ${qty}, ${unitPrice}, ${totalCost})
      `;
    }

    return NextResponse.json({ stock: nextStock });
  } catch (err) {
    console.error("PATCH /api/admin/stock error:", err);
    return NextResponse.json({ error: "Gagal memperbarui stok." }, { status: 500 });
  }
}
