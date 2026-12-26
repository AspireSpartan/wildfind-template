import assert from "node:assert/strict";
import http from "node:http";
import test from "node:test";
import { createPhotoStore, supabasePhotos } from "../server/photos.js";
import { databaseConnections, preparePhotoBucket, readSupabaseSettings } from "../server/supabase.js";

const ENV = {
  SUPABASE_DATABASE_URL: "postgresql://postgres.abc:p%23ss@pooler.example.com:5432/postgres",
  SUPABASE_URL: "https://abc.supabase.co",
  SUPABASE_SECRET_KEY: "sb_secret_made_up",
};
const PNG = Buffer.from("89504e470d0a1a0a00", "hex");

test("settings that can't work are explained before anything connects", () => {
  const read = (changes) => () => readSupabaseSettings({ ...ENV, ...changes });
  assert.equal(read()().bucket, "photos");
  assert.throws(read({ SUPABASE_URL: "https://YOUR-PROJECT.supabase.co" }), /fill in.*SUPABASE_URL$/);
  assert.throws(read({ SUPABASE_SECRET_KEY: "" }), /fill in.*SUPABASE_SECRET_KEY$/);
  assert.throws(read({ SUPABASE_SECRET_KEY: "sb_publishable_x" }), /publishable key/);
  assert.throws(read({ SUPABASE_DATABASE_URL: "postgresql://a:b#c@host:1/d" }), /%23/);
  const transactionPooler = ENV.SUPABASE_DATABASE_URL.replace("5432", "6543");
  assert.throws(read({ SUPABASE_DATABASE_URL: transactionPooler }), /session pooler/);
  assert.throws(read({ SUPABASE_CA_FILE: "no-such-file.crt" }), /doesn't exist/);
});

test("the database connection is always encrypted", () => {
  const databaseUrl = new URL(`${ENV.SUPABASE_DATABASE_URL}?sslmode=disable`);
  const { app, migrationsUrl } = databaseConnections({ databaseUrl });
  assert.ok(app.ssl);
  assert.doesNotMatch(app.connectionString, /sslmode/);
  assert.match(migrationsUrl, /sslmode=require/);
});

// Answers like the few parts of Supabase Storage the app uses. This isn't the real service.
const startFakeStorage = async () => {
  const files = new Map();
  const buckets = [];
  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks);
    const reply = (status, data) => {
      res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(data));
    };
    const path = req.url.replace("/storage/v1", "");
    if (req.headers.apikey !== ENV.SUPABASE_SECRET_KEY) return reply(403, { message: "no" });
    if (path === "/bucket" && req.method === "GET") return reply(200, buckets);
    if (path === "/bucket") {
      buckets.push(JSON.parse(body));
      return reply(200, { name: "photos" });
    }
    const name = path.split("/").at(-1);
    if (req.method === "POST") {
      files.set(name, body);
      return reply(200, { Key: name, Id: name });
    }
    if (req.method === "DELETE") {
      JSON.parse(body).prefixes.forEach((prefix) => files.delete(prefix));
      return reply(200, []);
    }
    if (!files.has(name)) return reply(404, { message: "Object not found" });
    return res.end(files.get(name));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const settings = { ...readSupabaseSettings(ENV), url: `http://127.0.0.1:${server.address().port}` };
  return { files, buckets, settings, stop: () => server.close() };
};

test("photos can be kept in a private Supabase bucket", async () => {
  const { files, buckets, settings, stop } = await startFakeStorage();
  try {
    await preparePhotoBucket(settings);
    await preparePhotoBucket(settings); // Finds the one it made
    assert.equal(buckets.length, 1);
    assert.equal(buckets[0].public, false);

    const photos = createPhotoStore(supabasePhotos(settings));
    const name = await photos.saveWith({ buffer: PNG }, async (saved) => saved);
    assert.deepEqual([...files.keys()], [name]);

    const sent = {};
    const res = { type: (type) => ((sent.type = type), res), send: (body) => (sent.body = body) };
    await photos.send(res, name);
    assert.equal(sent.type, ".png");
    assert.ok(sent.body.includes(PNG));

    const fail = () => Promise.reject(new Error("record not saved"));
    await assert.rejects(photos.saveWith({ buffer: PNG }, fail), /record not saved/);
    assert.equal(files.size, 1);

    buckets[0].public = true;
    await assert.rejects(preparePhotoBucket(settings), /is public/);
  } finally {
    stop();
  }
});
