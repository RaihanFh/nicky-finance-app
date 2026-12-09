import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

import { decideSignIn } from "../domain/auth";
import { prisma } from "../db/client";
import { env } from "./config";

/**
 * Google sign-in limited to the accounts registered in the `users` table (PRD 8.3).
 * The rule itself lives in src/domain/auth.ts so it can be unit tested.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: env.AUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt" },
  pages: { signIn: "/login", error: "/login" },
  providers: [
    Google({
      clientId: env.AUTH_GOOGLE_ID,
      clientSecret: env.AUTH_GOOGLE_SECRET,
    }),
  ],
  callbacks: {
    async signIn({ user, profile }) {
      const registered = await prisma.user.findMany({ select: { email: true } });
      const allowedEmails = registered.map((row) => row.email);

      const decision = decideSignIn(
        {
          email: user.email,
          emailVerified: profile?.email_verified === true,
        },
        allowedEmails,
      );

      if (decision === "ALLOW") return true;
      return `/login?error=${decision === "EMAIL_NOT_VERIFIED" ? "email_not_verified" : "not_registered"}`;
    },

    async jwt({ token, user }) {
      // `user` is only present on the sign-in request.
      if (user?.email) {
        const account = await prisma.user.findUnique({
          where: { email: user.email },
          select: { person: true, name: true },
        });

        if (account) {
          token.person = account.person;
          token.name = account.name;
        }
      }

      return token;
    },

    async session({ session, token }) {
      const person = token.person;
      if (person === "A" || person === "B") {
        session.user.person = person;
      }
      if (typeof token.name === "string") session.user.name = token.name;
      return session;
    },
  },
});
