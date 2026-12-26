import { existsSync } from "node:fs";
import path from "node:path";

export const ROOT = path.resolve(import.meta.dirname, "..");
export const ENV_FILE = path.join(ROOT, ".env");

if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

// Holds the local database and the uploaded photos. Never committed, and never served.
export const DATA_DIR = path.resolve(ROOT, process.env.DATA_DIR || "data");
export const PHOTOS_DIR = path.join(DATA_DIR, "photos");

export const PORT = Number(process.env.PORT) || 5173;
export const LOCAL_DATABASE_PORT = Number(process.env.LOCAL_DATABASE_PORT) || 54329;
export const LOCAL_DATABASE_URL = `postgresql://postgres:postgres@127.0.0.1:${LOCAL_DATABASE_PORT}/postgres?sslmode=disable`;

// "local" keeps everything in DATA_DIR, "cloud" keeps it in Supabase.
export const DATA_MODE = process.env.DATA_MODE || "local";
