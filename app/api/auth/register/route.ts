import { NextResponse } from "next/server";
import { getInitials, isValidEmail, type AuthUser } from "@/lib/auth";
import { hashPassword, setSessionCookie } from "@/lib/auth-server";
import { ensureSchema, ensureTenantDefaults, getSql, isDatabaseConfigured } from "@/lib/db";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database Neon (DATABASE_URL) belum dikonfigurasi." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const { name, businessName, email, password } = (body ?? {}) as Record<string, unknown>;
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanBusiness = typeof businessName === "string" ? businessName.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const rawPassword = typeof password === "string" ? password : "";

  if (cleanName.length < 2) {
    return NextResponse.json({ error: "Nama lengkap minimal 2 karakter." }, { status: 400 });
  }
  if (cleanBusiness.length < 2) {
    return NextResponse.json({ error: "Nama usaha laundry wajib diisi." }, { status: 400 });
  }
  if (!isValidEmail(cleanEmail)) {
    return NextResponse.json({ error: "Format email tidak valid." }, { status: 400 });
  }
  if (rawPassword.length < 8) {
    return NextResponse.json({ error: "Kata sandi minimal 8 karakter." }, { status: 400 });
  }

  try {
    await ensureSchema();
    const sql = getSql();

    const existing = await sql`
      SELECT id FROM users WHERE email = ${cleanEmail} LIMIT 1
    `;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Email ini sudah terdaftar. Silakan masuk atau gunakan Google." },
        { status: 409 },
      );
    }

    const passwordHash = hashPassword(rawPassword);
    const inserted = await sql`
      INSERT INTO users (name, email, password_hash, business_name, role)
      VALUES (${cleanName}, ${cleanEmail}, ${passwordHash}, ${cleanBusiness}, 'Owner')
      RETURNING id, name, email, business_name, role
    `;
    const row = inserted[0];
    const userId = String(row.id);

    await ensureTenantDefaults(userId, cleanName, cleanBusiness);

    const authUser: AuthUser = {
      id: userId,
      name: String(row.name),
      email: String(row.email),
      businessName: String(row.business_name),
      role: String(row.role),
      initials: getInitials(String(row.name)),
    };

    await setSessionCookie(authUser);
    return NextResponse.json({ user: authUser }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mendaftar. Periksa koneksi Neon PostgreSQL." },
      { status: 500 },
    );
  }
}
