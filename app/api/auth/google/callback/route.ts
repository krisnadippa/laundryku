import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getInitials, type AuthUser } from "@/lib/auth";
import { OAUTH_STATE_COOKIE_NAME, setSessionCookie } from "@/lib/auth-server";
import { ensureSchema, ensureTenantDefaults, getSql, isDatabaseConfigured } from "@/lib/db";

type GoogleTokenResponse = {
  access_token?: string;
  error?: string;
};

type GoogleUserInfo = {
  id?: string;
  email?: string;
  name?: string;
  verified_email?: boolean;
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");

  const loginUrl = new URL("/login", url.origin);

  if (oauthError || !code || !state) {
    loginUrl.searchParams.set("error", "google_cancelled");
    return NextResponse.redirect(loginUrl);
  }

  const cookieStore = await cookies();
  const savedState = cookieStore.get(OAUTH_STATE_COOKIE_NAME)?.value;
  cookieStore.delete(OAUTH_STATE_COOKIE_NAME);

  if (!savedState || savedState !== state) {
    loginUrl.searchParams.set("error", "google_state_invalid");
    return NextResponse.redirect(loginUrl);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret || !isDatabaseConfigured()) {
    loginUrl.searchParams.set("error", "google_not_configured");
    return NextResponse.redirect(loginUrl);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim() || url.origin;
  const redirectUri = `${appUrl.replace(/\/$/, "")}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      loginUrl.searchParams.set("error", "google_token_failed");
      return NextResponse.redirect(loginUrl);
    }

    const tokenData = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenData.access_token) {
      loginUrl.searchParams.set("error", "google_token_failed");
      return NextResponse.redirect(loginUrl);
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!profileRes.ok) {
      loginUrl.searchParams.set("error", "google_profile_failed");
      return NextResponse.redirect(loginUrl);
    }

    const profile = (await profileRes.json()) as GoogleUserInfo;
    const email = profile.email?.trim().toLowerCase();
    const googleId = profile.id?.trim();
    const name = profile.name?.trim() || email?.split("@")[0] || "Pengguna LaundryKu";

    if (!email || !googleId) {
      loginUrl.searchParams.set("error", "google_profile_failed");
      return NextResponse.redirect(loginUrl);
    }

    await ensureSchema();
    const sql = getSql();

    const existing = await sql`
      SELECT id, name, email, business_name, role, onboarding_completed
      FROM users
      WHERE google_id = ${googleId} OR email = ${email}
      LIMIT 1
    `;

    let row = existing[0];
    let isNewOrIncomplete = false;
    if (!row) {
      const inserted = await sql`
        INSERT INTO users (name, email, google_id, business_name, role)
        VALUES (${name}, ${email}, ${googleId}, ${`${name} Laundry`}, 'Owner')
        RETURNING id, name, email, business_name, role, onboarding_completed
      `;
      row = inserted[0];
      isNewOrIncomplete = true;
    } else {
      isNewOrIncomplete = !Boolean(row.onboarding_completed);
      await sql`
        UPDATE users
        SET google_id = COALESCE(google_id, ${googleId})
        WHERE id = ${row.id}
      `;
    }

    const userId = String(row.id);
    await ensureTenantDefaults(userId, String(row.name), String(row.business_name));

    const authUser: AuthUser = {
      id: userId,
      name: String(row.name),
      email: String(row.email),
      businessName: String(row.business_name),
      role: String(row.role),
      initials: getInitials(String(row.name)),
    };

    await setSessionCookie(authUser);
    return NextResponse.redirect(
      new URL(isNewOrIncomplete ? "/onboarding" : "/admin", url.origin),
    );
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    loginUrl.searchParams.set("error", "google_server_error");
    return NextResponse.redirect(loginUrl);
  }
}
