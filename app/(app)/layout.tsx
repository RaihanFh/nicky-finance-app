import { AppShell } from "@/src/components/app-shell";
import { signOutAction } from "@/src/server/actions";
import { requireSession } from "@/src/server/session";
import { personLabels } from "@/src/lib/labels";

// Every page in this group shows live database data and depends on the session
// cookie, so nothing under here may be prerendered at build time.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireSession();

  return (
    <AppShell
      userName={user.name}
      personLabel={`Akun ${user.person} · ${personLabels[user.person]}`}
      signOut={signOutAction}
    >
      {children}
    </AppShell>
  );
}
