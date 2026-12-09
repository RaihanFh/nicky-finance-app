import { z } from "zod";

/**
 * Every secret lives in Vercel environment variables (and .env.local locally).
 * None of these may be exposed to the browser: no NEXT_PUBLIC_ prefix here.
 */
const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required (Neon pooled connection string)"),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
  AUTH_GOOGLE_ID: z.string().min(1, "AUTH_GOOGLE_ID is required (Google OAuth client id)"),
  AUTH_GOOGLE_SECRET: z.string().min(1, "AUTH_GOOGLE_SECRET is required (Google OAuth client secret)"),
  BLOB_READ_WRITE_TOKEN: z.string().min(1, "BLOB_READ_WRITE_TOKEN is required (Vercel Blob)"),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Validates the environment and returns typed values, or throws one readable
 * error listing every missing/invalid variable.
 */
export function parseEnv(source: Record<string, string | undefined> = process.env): Env {
  const result = envSchema.safeParse(source);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(`Invalid environment variables:\n${details}`);
  }

  return result.data;
}

/** Parsed at import time so a misconfigured deployment fails on boot, not mid-request. */
export const env: Env = parseEnv();
