/**
 * The allowlist rule from AUTH-2, extracted so it can be unit tested without Google.
 * Pure functions only: no I/O, no framework imports.
 */

export type SignInDecision = "ALLOW" | "NOT_REGISTERED" | "EMAIL_NOT_VERIFIED";

export interface SignInAttempt {
  email: string | null | undefined;
  emailVerified: boolean | undefined;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Google accounts must be on the allowlist and have a verified email.
 * Unverified first, so an unverified stranger learns nothing about the allowlist.
 */
export function decideSignIn(
  attempt: SignInAttempt,
  allowedEmails: readonly string[],
): SignInDecision {
  if (!attempt.email || attempt.email.trim() === "") return "NOT_REGISTERED";
  if (attempt.emailVerified !== true) return "EMAIL_NOT_VERIFIED";

  const email = normalizeEmail(attempt.email);
  const allowed = allowedEmails.some((candidate) => normalizeEmail(candidate) === email);

  return allowed ? "ALLOW" : "NOT_REGISTERED";
}
