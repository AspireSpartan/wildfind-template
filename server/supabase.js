import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { ROOT } from "./config.js";

const REQUIRED = ["SUPABASE_DATABASE_URL", "SUPABASE_URL", "SUPABASE_SECRET_KEY"];

// Reads the Supabase settings, or explains which ones still need to be filled in.
export const readSupabaseSettings = (env = process.env) => {
  const missing = REQUIRED.filter((name) => !env[name] || env[name].includes("YOUR-"));
  if (missing.length > 0) {
    throw new Error(`Please fill in these lines of the .env file: ${missing.join(", ")}`);
  }

  if (!URL.canParse(env.SUPABASE_DATABASE_URL)) {
    throw new Error(
      "SUPABASE_DATABASE_URL can't be read. Characters such as # and @ in the password must be written as %23 and %40."
    );
  }
  const databaseUrl = new URL(env.SUPABASE_DATABASE_URL);
  if (databaseUrl.port === "6543") {
    throw new Error(
      "SUPABASE_DATABASE_URL is the transaction pooler (port 6543), which can't create tables. Copy the session pooler instead (port 5432)."
    );
  }
  if (!URL.canParse(env.SUPABASE_URL)) throw new Error("SUPABASE_URL must start with https://");
  if (env.SUPABASE_SECRET_KEY.startsWith("sb_publishable_")) {
    throw new Error("SUPABASE_SECRET_KEY is the publishable key. Copy a secret key instead.");
  }

  const caFile = env.SUPABASE_CA_FILE && path.resolve(ROOT, env.SUPABASE_CA_FILE);
  if (caFile && !existsSync(caFile)) throw new Error(`SUPABASE_CA_FILE doesn't exist: ${caFile}`);

  return {
    databaseUrl,
    caFile,
    url: env.SUPABASE_URL,
    secretKey: env.SUPABASE_SECRET_KEY,
    bucket: env.SUPABASE_PHOTO_BUCKET || "photos",
  };
};

// The app and Prisma's own commands ask for the same encrypted connection in different ways.
// Without a certificate file, neither can check who is on the other side.
export const databaseConnections = ({ databaseUrl, caFile }) => {
  const app = new URL(databaseUrl);
  app.searchParams.delete("sslmode"); // Would replace the "ssl" settings below
  const migrations = new URL(app);
  migrations.searchParams.set("sslmode", "require");
  migrations.searchParams.set("sslaccept", caFile ? "strict" : "accept_invalid_certs");
  if (caFile) migrations.searchParams.set("sslcert", caFile);

  return {
    app: {
      connectionString: app.href,
      ssl: caFile ? { ca: readFileSync(caFile, "utf8") } : { rejectUnauthorized: false },
    },
    migrationsUrl: migrations.href,
  };
};

export const openBucket = ({ url, secretKey, bucket }) => {
  const { storage } = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return { storage, bucket: storage.from(bucket) };
};

// Creates the bucket for photos if there isn't one, and refuses one that anybody can open.
export const preparePhotoBucket = async (settings) => {
  const { storage } = openBucket(settings);
  const { data: buckets, error } = await storage.listBuckets();
  if (error) throw new Error(`Supabase Storage refused the secret key: ${error.message}`);

  const existing = buckets.find(({ name }) => name === settings.bucket);
  if (existing?.public) {
    throw new Error(`The bucket "${settings.bucket}" is public. Make it private in Supabase first.`);
  }
  if (!existing) {
    const { error: problem } = await storage.createBucket(settings.bucket, { public: false });
    if (problem) throw new Error(`The photo bucket could not be created: ${problem.message}`);
  }
};
