import { NextResponse } from "next/server";
import { getInitials } from "@/lib/auth";
import { getSessionUser, setSessionCookie } from "@/lib/auth-server";
import { ensureSchema, getSql, isDatabaseConfigured } from "@/lib/db";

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
    const sql = getSql();
    const rows = await sql`
      SELECT
        name,
        email,
        business_name,
        business_address,
        admin_phone,
        bank_name,
        bank_account_number,
        bank_account_name,
        logo_url,
        invoice_notes,
        onboarding_completed
      FROM users
      WHERE id = ${user.id}
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) {
      return NextResponse.json({ error: "Pengguna tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({
      settings: {
        name: String(row.name),
        email: String(row.email),
        businessName: String(row.business_name),
        businessAddress: String(row.business_address ?? ""),
        adminPhone: String(row.admin_phone ?? ""),
        bankName: String(row.bank_name ?? ""),
        bankAccountNumber: String(row.bank_account_number ?? ""),
        bankAccountName: String(row.bank_account_name ?? ""),
        logoUrl: String(row.logo_url ?? ""),
        invoiceNotes: String(row.invoice_notes ?? ""),
        onboardingCompleted: Boolean(row.onboarding_completed),
      },
    });
  } catch (err) {
    console.error("GET /api/admin/settings error:", err);
    return NextResponse.json({ error: "Gagal memuat pengaturan." }, { status: 500 });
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

  const {
    name,
    businessName,
    businessAddress,
    adminPhone,
    bankName,
    bankAccountNumber,
    bankAccountName,
    logoUrl,
    invoiceNotes,
    onboardingCompleted,
  } = (body ?? {}) as Record<string, unknown>;

  const cleanName = typeof name === "string" && name.trim() ? name.trim() : user.name;
  const cleanBusiness =
    typeof businessName === "string" && businessName.trim()
      ? businessName.trim()
      : user.businessName;
  const cleanAddress = typeof businessAddress === "string" ? businessAddress.trim() : "";
  const cleanPhone = typeof adminPhone === "string" ? adminPhone.trim() : "";
  const cleanBank = typeof bankName === "string" ? bankName.trim() : "";
  const cleanAccNum =
    typeof bankAccountNumber === "string" ? bankAccountNumber.trim() : "";
  const cleanAccName =
    typeof bankAccountName === "string" ? bankAccountName.trim() : "";
  const cleanLogo = typeof logoUrl === "string" ? logoUrl.trim() : "";
  const cleanNotes = typeof invoiceNotes === "string" ? invoiceNotes.trim() : "";
  const completed = typeof onboardingCompleted === "boolean" ? onboardingCompleted : true;

  try {
    await ensureSchema();
    const sql = getSql();
    await sql`
      UPDATE users
      SET
        name = ${cleanName},
        business_name = ${cleanBusiness},
        business_address = ${cleanAddress},
        admin_phone = ${cleanPhone},
        bank_name = ${cleanBank},
        bank_account_number = ${cleanAccNum},
        bank_account_name = ${cleanAccName},
        logo_url = ${cleanLogo},
        invoice_notes = ${cleanNotes},
        onboarding_completed = ${completed}
      WHERE id = ${user.id}
    `;

    // Sinkronkan cookie sesi dengan nama & bisnis terbaru
    await setSessionCookie({
      ...user,
      name: cleanName,
      businessName: cleanBusiness,
      initials: getInitials(cleanName),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/admin/settings error:", err);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan." }, { status: 500 });
  }
}
