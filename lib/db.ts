import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let schemaInitialized = false;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getSql(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL belum diatur. Tambahkan connection string Neon PostgreSQL di file .env.local",
    );
  }
  return neon(url);
}

/**
 * Membuat seluruh tabel SaaS LaundryKu secara idempoten jika belum ada di Neon.
 */
export async function ensureSchema(): Promise<void> {
  if (schemaInitialized) return;
  const sql = getSql();

  await sql`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`;

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT,
      google_id TEXT UNIQUE,
      business_name TEXT NOT NULL DEFAULT 'LaundryKu',
      business_address TEXT NOT NULL DEFAULT '',
      admin_phone TEXT NOT NULL DEFAULT '',
      bank_name TEXT NOT NULL DEFAULT '',
      bank_account_number TEXT NOT NULL DEFAULT '',
      bank_account_name TEXT NOT NULL DEFAULT '',
      logo_url TEXT NOT NULL DEFAULT '',
      invoice_notes TEXT NOT NULL DEFAULT '',
      onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
      role TEXT NOT NULL DEFAULT 'Owner',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS business_address TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_phone TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_name TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_account_number TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS bank_account_name TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS logo_url TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS invoice_notes TEXT NOT NULL DEFAULT ''`;
  await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE`;

  await sql`
    CREATE TABLE IF NOT EXISTS branches (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      code TEXT NOT NULL,
      address TEXT NOT NULL DEFAULT '',
      manager TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Tutup Sementara')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS services (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      unit TEXT NOT NULL,
      price INTEGER NOT NULL CHECK (price >= 0),
      icon TEXT NOT NULL DEFAULT 'shirt',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS customers (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      order_code TEXT NOT NULL,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL DEFAULT '',
      service_name TEXT NOT NULL,
      items INTEGER NOT NULL DEFAULT 1 CHECK (items >= 1),
      weight_kg NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (weight_kg >= 0),
      total INTEGER NOT NULL CHECK (total >= 0),
      status TEXT NOT NULL DEFAULT 'Diterima' CHECK (status IN ('Diterima', 'Dicuci', 'Dikeringkan', 'Disetrika', 'Siap Diantar', 'Selesai')),
      due_date DATE NOT NULL DEFAULT CURRENT_DATE,
      paid BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS stock_items (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('Detergen', 'Aroma', 'Kemasan', 'Perlengkapan')),
      unit TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      min_stock INTEGER NOT NULL DEFAULT 5 CHECK (min_stock >= 0),
      price INTEGER NOT NULL DEFAULT 0 CHECK (price >= 0),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS stock_movements (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
      stock_item_id UUID NOT NULL REFERENCES stock_items(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK (type IN ('IN', 'OUT')),
      qty INTEGER NOT NULL CHECK (qty > 0),
      unit_price INTEGER NOT NULL DEFAULT 0,
      total_cost INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  schemaInitialized = true;
}

/**
 * Menyiapkan 1 cabang awal dan daftar layanan standar untuk tenant baru.
 * Tidak menyisipkan data pesanan, pelanggan, atau stok demo.
 */
export async function ensureTenantDefaults(
  userId: string,
  ownerName: string,
  businessName: string,
): Promise<void> {
  const sql = getSql();

  const existingBranches = await sql`
    SELECT id FROM branches WHERE user_id = ${userId} LIMIT 1
  `;
  if (existingBranches.length === 0) {
    const branchName = businessName.trim()
      ? `${businessName.trim()} — Pusat`
      : "Cabang Utama";
    await sql`
      INSERT INTO branches (user_id, name, code, address, manager, phone, status)
      VALUES (${userId}, ${branchName}, 'PST', 'Alamat belum diatur', ${ownerName}, '-', 'Aktif')
    `;
  }

  const existingServices = await sql`
    SELECT id FROM services WHERE user_id = ${userId} LIMIT 1
  `;
  if (existingServices.length === 0) {
    await sql`
      INSERT INTO services (user_id, name, unit, price, icon)
      VALUES
        (${userId}, 'Cuci Kiloan Reguler', 'kg', 7000, 'scale'),
        (${userId}, 'Cuci Kilat Express', 'kg', 12000, 'sparkles'),
        (${userId}, 'Cuci Satuan', 'pcs', 8000, 'shirt'),
        (${userId}, 'Setrika Saja', 'kg', 5000, 'iron')
    `;
  }
}
