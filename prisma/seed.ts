import { config as loadEnv } from "dotenv";

// Prisma 7 does not load env files; load them before the client is imported.
loadEnv({ path: [".env.local", ".env"], quiet: true });

const { prisma } = await import("../src/db/client");

/**
 * Registers the two Google accounts the app accepts (PRD 8.3). Display names are
 * set here on purpose: they are not read from the Google profile.
 */
const accounts = [
  { email: "raihanfh305@gmail.com", person: "A" as const, name: "Afiizh" },
  { email: "putrisakti32@gmail.com", person: "B" as const, name: "Uti" },
];

for (const account of accounts) {
  await prisma.user.upsert({
    where: { email: account.email },
    update: { person: account.person, name: account.name },
    create: account,
  });
}

const users = await prisma.user.findMany({
  orderBy: { person: "asc" },
  select: { person: true, email: true, name: true },
});

console.table(users);
await prisma.$disconnect();
