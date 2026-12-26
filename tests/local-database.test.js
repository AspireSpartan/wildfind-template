import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { applyMigrations, connect } from "../server/database.js";
import { isLocalDatabaseRunning, startLocalDatabase } from "../server/local-database.js";

const PORT = 54398;
const URL = `postgresql://postgres:postgres@127.0.0.1:${PORT}/postgres?sslmode=disable`;

test("the local database keeps its data after a restart", async () => {
  const folder = await mkdtemp(path.join(os.tmpdir(), "wildfind-database-"));
  const run = async (action) => {
    const stop = await startLocalDatabase({ folder: path.join(folder, "database"), port: PORT });
    await applyMigrations(URL);
    const prisma = connect({ connectionString: URL });
    try {
      return await action(prisma);
    } finally {
      await prisma.$disconnect();
      await stop();
    }
  };

  try {
    const message = { name: "Niño", email: "n@example.com", subject: "Hi", message: "Hello" };
    await run((prisma) => prisma.contactMessage.create({ data: message }));
    assert.equal(await isLocalDatabaseRunning(PORT), false);
    const saved = await run((prisma) => prisma.contactMessage.findMany());
    assert.deepEqual(saved.map(({ name }) => name), ["Niño"]);
  } finally {
    await rm(folder, { recursive: true });
  }
});
