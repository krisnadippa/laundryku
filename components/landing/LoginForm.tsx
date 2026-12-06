"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Building2,
  Eye,
  EyeOff,
  GoogleIcon,
  Lock,
  LogIn,
  Mail,
  User,
} from "@/components/icons";
import { Button } from "@/components/ui";
import { isValidEmail } from "@/lib/auth";

export type AuthMode = "login" | "register";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  google_not_configured:
    "Google OAuth belum dikonfigurasi. Tambahkan GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, dan DATABASE_URL di .env.local.",
  google_cancelled: "Login dengan Google dibatalkan.",
  google_state_invalid: "Sesi verifikasi Google tidak valid. Silakan coba lagi.",
  google_token_failed: "Gagal menukar token otorisasi dengan Google.",
  google_profile_failed: "Gagal mengambil profil email dari akun Google.",
  google_server_error: "Terjadi kendala saat menyimpan akun Google ke database Neon.",
};

export function LoginForm({ mode = "login" }: { mode?: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRegister = mode === "register";

  const oauthErrorCode = searchParams.get("error");
  const oauthErrorMessage = oauthErrorCode
    ? OAUTH_ERROR_MESSAGES[oauthErrorCode] ?? "Gagal masuk dengan Google."
    : "";

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const visibleError = error || oauthErrorMessage;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (isRegister) {
      if (fullName.trim().length < 2) {
        setError("Nama lengkap minimal 2 karakter.");
        return;
      }
      if (businessName.trim().length < 2) {
        setError("Nama usaha laundry wajib diisi.");
        return;
      }
    }

    if (!email.trim()) {
      setError("Email wajib diisi.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("Format email belum valid.");
      return;
    }
    if (!password) {
      setError("Kata sandi wajib diisi.");
      return;
    }
    if (isRegister && password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { name: fullName, businessName, email, password }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };

      if (!res.ok) {
        setError(data.error || "Autentikasi gagal. Silakan coba lagi.");
        setSubmitting(false);
        return;
      }

      setSuccess(
        isRegister
          ? "Pendaftaran berhasil! Mengarahkan ke pengisian profil usaha…"
          : "Login berhasil! Mengarahkan ke dashboard…",
      );
      setTimeout(() => {
        router.push(
          isRegister ? "/onboarding?login=success" : "/admin?login=success",
        );
        router.refresh();
      }, 600);
    } catch {
      setError("Tidak dapat terhubung ke server. Silakan coba lagi.");
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Tombol Google Auth */}
      <a
        href="/api/auth/google"
        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-border bg-surface px-4 text-sm font-bold text-foreground shadow-xs transition-all duration-200 hover:border-primary/40 hover:bg-muted/60"
      >
        <GoogleIcon className="h-5 w-5 shrink-0" />
        {isRegister ? "Daftar cepat dengan Google" : "Masuk dengan Google"}
      </a>

      {/* Pembatas */}
      <div className="relative flex items-center">
        <div className="flex-1 border-t border-border" />
        <span className="px-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          atau dengan email
        </span>
        <div className="flex-1 border-t border-border" />
      </div>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {isRegister && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="full-name"
                className="mb-1.5 block text-sm font-bold text-foreground"
              >
                Nama lengkap
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="full-name"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Nama pemilik"
                  className="h-12 w-full rounded-xl border border-border bg-surface pl-11 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="business-name"
                className="mb-1.5 block text-sm font-bold text-foreground"
              >
                Nama laundry
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="business-name"
                  type="text"
                  autoComplete="organization"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="Nama usaha laundry"
                  className="h-12 w-full rounded-xl border border-border bg-surface pl-11 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                />
              </div>
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-bold text-foreground"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@usaha.com"
              aria-describedby={visibleError ? "auth-error" : undefined}
              aria-invalid={visibleError ? true : undefined}
              className="h-12 w-full rounded-xl border border-border bg-surface pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-bold text-foreground">
            Kata sandi
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimal 8 karakter"
              className="h-12 w-full rounded-xl border border-border bg-surface pl-11 pr-12 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </div>

        {success && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-800"
          >
            {success}
          </p>
        )}

        {visibleError && (
          <p
            id="auth-error"
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700"
          >
            {visibleError}
          </p>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          <LogIn />
          {submitting
            ? "Memproses…"
            : isRegister
              ? "Buat Akun & Masuk Dashboard"
              : "Masuk ke Dashboard"}
        </Button>

        <p className="text-center text-sm text-muted-foreground">
          {isRegister ? (
            <>
              Sudah punya akun?{" "}
              <Link href="/login" className="font-bold text-primary hover:underline">
                Masuk di sini
              </Link>
            </>
          ) : (
            <>
              Belum punya akun?{" "}
              <Link href="/register" className="font-bold text-primary hover:underline">
                Daftar gratis 14 hari
              </Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
