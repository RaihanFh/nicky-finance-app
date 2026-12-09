import { redirect } from "next/navigation";

import { auth } from "./auth";

export interface SessionUser {
  person: "A" | "B";
  name: string;
  email: string;
}

/**
 * Server-side session guard (AUTH-1, AUTH-5). Every page and Server Action that
 * touches data calls this; the UI never decides access on its own.
 */
export async function requireSession(): Promise<SessionUser> {
  const session = await auth();
  const user = session?.user;

  if (!user?.person) {
    redirect("/login");
  }

  return {
    person: user.person,
    name: user.name ?? "",
    email: user.email ?? "",
  };
}
