// Writes the SQL for what changed in prisma/schema.prisma since the last migration.
// The app runs it the next time it starts.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "../server/config.js";
import { openDatabase, runPrisma } from "../server/database.js";

const name = process.argv[2];
if (!/^[a-z0-9_]+$/.test(name || "")) {
  console.error("Usage: npm run new-migration <name>, for example: npm run new-migration add_item_color");
  process.exit(1);
}

const { migrationsUrl, close } = await openDatabase();
try {
  const sql = await runPrisma(
    [
      "migrate",
      "diff",
      "--from-config-datasource",
      "--to-schema",
      "prisma/schema.prisma",
      "--script",
    ],
    migrationsUrl
  );
  if (!/^(ALTER|CREATE|DROP)/m.test(sql)) {
    console.log("The database already matches prisma/schema.prisma.");
  } else {
    const time = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
    const folder = path.join(ROOT, "prisma", "migrations", `${time}_${name}`);
    mkdirSync(folder);
    writeFileSync(path.join(folder, "migration.sql"), sql);
    console.log(`Created ${path.relative(ROOT, folder)}. Read it, then restart the app.`);
  }
} finally {
  await close();
}
