// Switches where the app keeps its data: "local" (this computer) or "cloud" (Supabase).
// Nothing is copied between the two, and switching back finds everything as it was.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ENV_FILE, ROOT } from "../server/config.js";
import { openDatabase } from "../server/database.js";
import { preparePhotoBucket, readSupabaseSettings } from "../server/supabase.js";

const mode = process.argv[2];

const setMode = () => {
  const text = readFileSync(ENV_FILE, "utf8");
  const line = `DATA_MODE=${mode}`;
  const isSet = /^DATA_MODE=.*$/m.test(text);
  writeFileSync(ENV_FILE, isSet ? text.replace(/^DATA_MODE=.*$/m, line) : `${line}\n${text}`);
};

const switchToCloud = async () => {
  const settings = readSupabaseSettings();
  console.log("Connecting to Supabase and creating the tables...");
  const { close } = await openDatabase({ mode });
  await close();
  console.log("Checking the storage for photos...");
  await preparePhotoBucket(settings);
};

try {
  if (!["local", "cloud"].includes(mode)) throw new Error("Usage: npm run use-local, or npm run use-cloud");
  if (!existsSync(ENV_FILE)) {
    copyFileSync(path.join(ROOT, ".env.example"), ENV_FILE);
    console.log("Created the .env file.");
    process.loadEnvFile(ENV_FILE);
  }
  if (mode === "cloud") await switchToCloud();
  setMode();
  console.log(
    mode === "cloud"
      ? "Done. Data is now kept in your Supabase project.\nRestart the app. A new database has no admin yet: npm run add-admin"
      : "Done. Data is now kept on this computer. Restart the app."
  );
} catch (error) {
  console.error(`${error.stderr || error.message}\n\nNothing was switched.`);
  process.exitCode = 1;
}
