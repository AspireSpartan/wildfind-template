import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { promisify } from "node:util";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { config } from "../wildfind.config.js";
import {
  DATA_DIR,
  DATA_MODE,
  LOCAL_DATABASE_PORT,
  LOCAL_DATABASE_URL,
  PHOTOS_DIR,
  ROOT,
} from "./config.js";
import { isLocalDatabaseRunning, startLocalDatabase } from "./local-database.js";
import { localPhotos, supabasePhotos } from "./photos.js";
import { databaseConnections, readSupabaseSettings } from "./supabase.js";

export const connect = (connection) => new PrismaClient({ adapter: new PrismaPg(connection) });

// Runs one of Prisma's own commands on a database, and returns what it printed.
// It runs apart from this process, which must stay free to answer for the local database.
export const runPrisma = async (args, databaseUrl) => {
  const prismaCli = createRequire(import.meta.url).resolve("prisma/build/index.js");
  const { stdout } = await promisify(execFile)(process.execPath, [prismaCli, ...args], {
    cwd: ROOT,
    env: { ...process.env, PRISMA_DATABASE_URL: databaseUrl, PRISMA_HIDE_UPDATE_MESSAGE: "1" },
  });
  return stdout;
};

// Brings the tables up to date with prisma/migrations. Does nothing when they already are.
export const applyMigrations = (databaseUrl) => runPrisma(["migrate", "deploy"], databaseUrl);

// "mustStart" refuses to share a local database that another copy of the app is running.
const openLocal = async ({ mustStart }) => {
  const isRunning = await isLocalDatabaseRunning(LOCAL_DATABASE_PORT);
  if (isRunning && mustStart) {
    throw new Error(
      `Port ${LOCAL_DATABASE_PORT} is in use, so ${config.name} is probably already running in another window.`
    );
  }
  const stop = isRunning
    ? async () => {}
    : await startLocalDatabase({
        folder: path.join(DATA_DIR, "database"),
        port: LOCAL_DATABASE_PORT,
      });
  return {
    connection: { connectionString: LOCAL_DATABASE_URL },
    migrationsUrl: LOCAL_DATABASE_URL,
    photos: localPhotos(PHOTOS_DIR),
    stop,
  };
};

const openCloud = async () => {
  const settings = readSupabaseSettings();
  const { app, migrationsUrl } = databaseConnections(settings);
  return {
    connection: app,
    migrationsUrl,
    photos: supabasePhotos(settings),
    stop: async () => {},
  };
};

// Opens the database and the photos that "mode" asks for, and brings the tables up to date.
export const openDatabase = async ({ mode = DATA_MODE, mustStart = false } = {}) => {
  if (!["local", "cloud"].includes(mode)) {
    throw new Error(`DATA_MODE in the .env file must be local or cloud, not "${mode}".`);
  }
  const { connection, migrationsUrl, photos, stop } =
    mode === "cloud" ? await openCloud() : await openLocal({ mustStart });

  try {
    await applyMigrations(migrationsUrl);
  } catch (error) {
    await stop();
    throw error;
  }
  const prisma = connect(connection);
  return {
    prisma,
    photos,
    migrationsUrl,
    close: async () => {
      await prisma.$disconnect();
      await stop();
    },
  };
};
