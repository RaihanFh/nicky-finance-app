import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      /** Internal identity key from the `users` table (AUTH-3). */
      person: "A" | "B";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    person?: "A" | "B";
  }
}
