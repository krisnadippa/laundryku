import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { WashingMachine } from "@/components/icons";
import { OnboardingForm } from "@/components/landing/OnboardingForm";
import { getSessionUser } from "@/lib/auth-server";

export const metadata: Metadata = {
  title: "Lengkapi Profil Usaha",
  description: "Isi data awal usaha laundry Anda untuk ditampilkan pada invoice digital.",
};

async function OnboardingGate() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="w-full max-w-2xl rounded-bubble border border-border bg-surface p-6 shadow-lift sm:p-10">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-on-primary">
          <WashingMachine className="text-xl" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-extrabold text-foreground">
            Lengkapi Profil Laundry Anda
          </h1>
          <p className="text-sm text-muted-foreground">
            Data ini akan tampil otomatis pada link invoice digital pelanggan. Bisa diubah kapan saja di menu Pengaturan.
          </p>
        </div>
      </div>

      <OnboardingForm user={user} />
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 sm:px-6">
      <Suspense
        fallback={<div className="h-96 w-full max-w-2xl animate-pulse rounded-bubble bg-muted" />}
      >
        <OnboardingGate />
      </Suspense>
    </main>
  );
}
