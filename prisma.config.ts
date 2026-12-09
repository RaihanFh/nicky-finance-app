import { defineConfig, env } from "prisma/config";
import { config as loadEnv } from "dotenv";

// Prisma 7 does not load .env files by itself. Prefer .env.local (the Next.js
// convention); fall back to .env for CI or a plain clone.
loadEnv({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrations need a direct (non-pooled) connection; the app itself talks to
    // Neon through the pooled URL. DIRECT_URL is optional locally.
    url: process.env.DIRECT_URL ?? env("DATABASE_URL"),
  },
});
