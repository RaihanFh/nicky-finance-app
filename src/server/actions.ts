"use server";

import { signOut } from "./auth";

/** Sign out (AUTH-6). Lives in a Server Action so the session cookie is cleared server-side. */
export async function signOutAction() {
  await signOut({ redirectTo: "/login" });
}
