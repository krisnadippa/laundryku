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

    const rows = await sql`
      SELECT id, name, code, address, manager, phone, status
      FROM branches
      WHERE user_id = ${user.id}
      ORDER BY created_at ASC
    `;

    const branches = rows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      code: String(row.code),
      address: String(row.address),
      manager: String(row.manager),
      phone: String(row.phone),
      status: row.status === "Tutup Sementara" ? "Tutup Sementara" : "Aktif",
    }));

    return NextResponse.json({ branches });
  } catch (err) {
    console.error("GET /api/admin/branches error:", err);
    return NextResponse.json({ error: "Gagal memuat cabang." }, { status: 500 });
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

  const { name, code, address, manager, phone } = (body ?? {}) as Record<string, unknown>;
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanCode =
    typeof code === "string" ? code.trim().toUpperCase().slice(0, 5) : "";
  const cleanAddress = typeof address === "string" ? address.trim() : "";
  const cleanManager = typeof manager === "string" ? manager.trim() : user.name;
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";

  if (!cleanName || !cleanCode) {
    return NextResponse.json(
      { error: "Nama cabang dan kode cabang wajib diisi." },
      { status: 400 },
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO branches (user_id, name, code, address, manager, phone, status)
      VALUES (${user.id}, ${cleanName}, ${cleanCode}, ${cleanAddress}, ${cleanManager}, ${cleanPhone}, 'Aktif')
      RETURNING id, name, code, address, manager, phone, status
    `;
    const row = rows[0];
    return NextResponse.json(
      {
        branch: {
          id: String(row.id),
          name: String(row.name),
          code: String(row.code),
          address: String(row.address),
          manager: String(row.manager),
          phone: String(row.phone),
          status: String(row.status),
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/admin/branches error:", err);
    return NextResponse.json({ error: "Gagal menambah cabang." }, { status: 500 });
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

  const { id, status } = (body ?? {}) as Record<string, unknown>;
  if (typeof id !== "string" || (status !== "Aktif" && status !== "Tutup Sementara")) {
    return NextResponse.json({ error: "Data pembaruan cabang tidak valid." }, { status: 400 });
  }

  try {
    const sql = getSql();
    await sql`
      UPDATE branches
      SET status = ${status}
      WHERE id = ${id} AND user_id = ${user.id}
    `;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/admin/branches error:", err);
    return NextResponse.json({ error: "Gagal mengubah status cabang." }, { status: 500 });
  }
}
