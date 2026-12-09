import { redirect } from "next/navigation";

import { auth } from "@/src/server/auth";
import { signInWithGoogle } from "./actions";

// The login page reads the session cookie to bounce already-signed-in users.
export const dynamic = "force-dynamic";

const errorMessages: Record<string, string> = {
  not_registered: "Akun Google ini belum terdaftar. Hanya dua akun yang diizinkan.",
  email_not_verified: "Email akun Google ini belum terverifikasi.",
  Configuration: "Konfigurasi login bermasalah. Coba lagi sebentar lagi.",
  AccessDenied: "Akses ditolak. Coba masuk dengan akun yang terdaftar.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const session = await auth();
  if (session?.user?.person) redirect("/");

  const params = await searchParams;
  const errorCode = typeof params.error === "string" ? params.error : undefined;
  const message = errorCode
    ? (errorMessages[errorCode] ?? "Gagal masuk. Silakan coba lagi.")
    : null;
  const nextPath =
    typeof params.next === "string" && params.next.startsWith("/") ? params.next : "/";

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
            Nicky Finance
          </p>
          <h1 className="mt-3 font-heading text-2xl font-bold text-primary">
            Catatan Keuangan Berdua
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Masuk untuk mencatat pemasukan, pengeluaran, dan piutang.
          </p>
        </div>

        {message ? (
          <div
            role="alert"
            className="mb-4 rounded-md border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            {message}
          </div>
        ) : null}

        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value={nextPath} />
          <button
            type="submit"
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-[#162d4a] focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
          >
            Masuk dengan Google
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Hanya akun yang sudah terdaftar yang bisa masuk.
        </p>
      </div>
    </main>
  );
}
