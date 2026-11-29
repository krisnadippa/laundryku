import { NextResponse } from "next/server";
import { getInitials, isValidEmail, type AuthUser } from "@/lib/auth";
import { setSessionCookie, verifyPassword } from "@/lib/auth-server";
import { ensureSchema, getSql, isDatabaseConfigured } from "@/lib/db";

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

  const { email, password } = (body ?? {}) as Record<string, unknown>;
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const rawPassword = typeof password === "string" ? password : "";

  if (!isValidEmail(cleanEmail) || !rawPassword) {
    return NextResponse.json(
      { error: "Email dan kata sandi wajib diisi dengan benar." },
      { status: 400 },
    );
  }

  try {
    await ensureSchema();
    const sql = getSql();

    const rows = await sql`
      SELECT id, name, email, password_hash, business_name, role
      FROM users
      WHERE email = ${cleanEmail}
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 },
      );
    }

    if (!row.password_hash) {
      return NextResponse.json(
        { error: "Akun ini terdaftar via Google. Silakan klik Masuk dengan Google." },
        { status: 401 },
      );
    }

    const valid = verifyPassword(rawPassword, String(row.password_hash));
    if (!valid) {
      return NextResponse.json(
        { error: "Email atau kata sandi salah." },
        { status: 401 },
      );
    }

    const authUser: AuthUser = {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      businessName: String(row.business_name),
      role: String(row.role),
      initials: getInitials(String(row.name)),
    };

    await setSessionCookie(authUser);
    return NextResponse.json({ user: authUser });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat masuk. Periksa koneksi Neon PostgreSQL." },
      { status: 500 },
    );
  }
}
