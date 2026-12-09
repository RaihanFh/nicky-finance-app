"use client";

import { HandCoins, LayoutDashboard, LogOut, Receipt } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/src/lib/utils";

const navigation = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transaksi", icon: Receipt },
  { href: "/debts", label: "Hutang", icon: HandCoins },
] as const;

interface AppShellProps {
  userName: string;
  personLabel: string;
  signOut: () => Promise<void>;
  children: React.ReactNode;
}

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function AppShell({ userName, personLabel, signOut, children }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-dvh md:flex">
      {/* Desktop: navy left sidebar from 768 px */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between bg-sidebar text-sidebar-foreground md:flex">
        <div>
          <div className="border-b border-sidebar-border px-6 py-5">
            <p className="font-mono text-[11px] tracking-widest text-sidebar-foreground/60 uppercase">
              Nicky Finance
            </p>
            <p className="mt-1 font-heading text-lg font-semibold text-sidebar-primary">
              Catatan Berdua
            </p>
          </div>

          <nav className="mt-2 flex flex-col gap-1 px-3" aria-label="Navigasi utama">
            {navigation.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors",
                    active
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                  )}
                >
                  <item.icon className="size-4" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-sidebar-border px-6 py-4">
          <p className="text-sm font-medium text-sidebar-primary">{userName}</p>
          <p className="mb-3 text-xs text-sidebar-foreground/60">{personLabel}</p>
          <form action={signOut}>
            <button
              type="submit"
              className="flex min-h-9 items-center gap-2 rounded-md px-3 text-xs text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <LogOut className="size-3.5" aria-hidden />
              Keluar
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Phones: compact top bar with the signed-in name */}
        <header className="flex items-center justify-between border-b bg-card px-4 py-3 md:hidden">
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              Nicky Finance
            </p>
            <p className="truncate font-heading text-base font-semibold text-primary">{userName}</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="flex min-h-11 min-w-11 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted"
              aria-label="Keluar"
            >
              <LogOut className="size-4" aria-hidden />
            </button>
          </form>
        </header>

        <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 pt-4 pb-24 md:px-8 md:py-8">
          {children}
        </main>

        {/* Phones: bottom tab bar */}
        <nav
          aria-label="Navigasi utama"
          className="fixed inset-x-0 bottom-0 z-10 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <ul className="grid grid-cols-3">
            {navigation.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] transition-colors",
                      active ? "font-medium text-primary" : "text-muted-foreground",
                    )}
                  >
                    <item.icon className="size-5" aria-hidden />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
