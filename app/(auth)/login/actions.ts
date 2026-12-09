"use server";

import { signIn } from "@/src/server/auth";

export async function signInWithGoogle(formData: FormData) {
  const next = formData.get("next");
  const redirectTo = typeof next === "string" && next.startsWith("/") ? next : "/";

  await signIn("google", { redirectTo });
}
