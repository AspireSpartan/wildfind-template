import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test, { after, before } from "node:test";
import { createApp } from "../server/app.js";
import { applyMigrations, connect } from "../server/database.js";
import { startLocalDatabase } from "../server/local-database.js";
import { CATEGORY_NAMES } from "../src/constants/categories.js";
import { config } from "../wildfind.config.js";
import { hashPassword } from "../server/passwords.js";
import { localPhotos } from "../server/photos.js";

// Runs the real server on an empty database that only exists in memory.
const DATABASE_PORT = 54399;
const DATABASE_URL = `postgresql://postgres:postgres@127.0.0.1:${DATABASE_PORT}/postgres?sslmode=disable`;
const EMAIL = "admin@example.com";
const PASSWORD = "correct horse";
const PNG = new Blob([Buffer.from("89504e470d0a1a0a00", "hex")], { type: "image/png" });

// Follow wildfind.config.js, so these tests still pass after you change it.
const digits = ({ format }) => (format || "###").replaceAll("#", "1");

const ITEM = {
  itemName: "Phone",
  category: CATEGORY_NAMES[0],
  dateFound: "2026-01-05",
  location: "Gym",
  description: "Cracked corner",
  name: "Finder Fay",
  schoolId: digits(config.idNumber),
};
const PERSON = {
  name: "Owner Ola",
  idNumber: digits(config.idNumber),
  email: "ola@example.com",
  phoneNumber: digits(config.phoneNumber),
  description: "It is mine",
};

let stopDatabase, prisma, server, base, photosFolder, cookie, resetToken;

const send = (method, url, { body, as = "", headers = {} } = {}) => {
  const isForm = body instanceof FormData;
  return fetch(`${base}${url}`, {
    method,
    headers: {
      cookie: as,
      ...(body && !isForm ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: body && !isForm ? JSON.stringify(body) : body,
  });
};
const list = async (url, as = cookie) => (await send("GET", url, { as })).json();
const form = (fields, photo) => {
  const data = new FormData();
  Object.entries(fields).forEach(([name, value]) => data.append(name, value));
  if (photo) data.append("photo", photo, "../../my name.png");
  return data;
};
const signIn = (password) => send("POST", "/login", { body: { email: EMAIL, password } });
const cookieFrom = (response) => response.headers.get("set-cookie").split(";")[0];
const addItem = async (title) => {
  const body = form({ ...ITEM, itemName: title });
  assert.equal((await send("POST", "/items", { as: cookie, body })).status, 201);
  return (await list("/items")).find((item) => item.title === title);
};
const addRequest = async (itemId, name) => {
  const body = form({ ...PERSON, name, itemId });
  assert.equal((await send("POST", "/requests", { body })).status, 201);
  return (await list("/requests")).find((request) => request.personName === name);
};

before(async () => {
  stopDatabase = await startLocalDatabase({ port: DATABASE_PORT });
  await applyMigrations(DATABASE_URL);
  prisma = connect({ connectionString: DATABASE_URL });
  await prisma.admin.create({
    data: { email: EMAIL, name: "Ada", role: "Staff", passwordHash: await hashPassword(PASSWORD) },
  });
  photosFolder = await mkdtemp(path.join(os.tmpdir(), "wildfind-"));
  const app = createApp({
    prisma,
    photos: localPhotos(photosFolder),
    sendResetLink: (email, token) => {
      resetToken = token;
    },
    limits: { account: 15, submissions: 100 },
  });
  server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api`;
  cookie = cookieFrom(await signIn(PASSWORD));
});

after(async () => {
  server?.closeAllConnections();
  server?.close();
  await prisma?.$disconnect();
  await stopDatabase?.();
  if (photosFolder) await rm(photosFolder, { recursive: true });
});

test("everything except the visitor pages needs an admin", async () => {
  const closed = [
    ...["/me", "/items", "/claimed-items", "/requests", "/history", "/messages", "/admin-log"].map(
      (url) => ["GET", url]
    ),
    ["GET", "/photos/x.png"],
    ["POST", "/items"],
    ["POST", "/items/import"],
    ["POST", "/requests/x/approve"],
    ["POST", "/requests/x/deny"],
    ["DELETE", "/messages/x"],
    ["POST", "/password"],
  ];
  for (const [method, url] of closed) {
    assert.equal((await send(method, url)).status, 401, `${method} ${url}`);
    const madeUp = await send(method, url, { as: "wildfind_session=made-up" });
    assert.equal(madeUp.status, 401, `${method} ${url} with a made-up session`);
  }
  assert.equal((await send("GET", "/public-items")).status, 200);
});

test("visitors never see names, school IDs, descriptions or photos", async () => {
  const { id } = await addItem("Private phone");
  const item = (await list("/public-items", "")).find((entry) => entry.id === id);
  assert.deepEqual(Object.keys(item).sort(), [
    "category",
    "date",
    "id",
    "location",
    "timestamp",
    "title",
  ]);
});

test("photos are checked, renamed and only shown to admins", async () => {
  const { id } = await addItem("Item with a photo request");
  const fake = new Blob(["<script>alert(1)</script>"], { type: "image/png" });
  const submit = (photo, itemId = id) =>
    send("POST", "/requests", { body: form({ ...PERSON, name: "Photo Pia", itemId }, photo) });

  assert.equal((await submit(fake)).status, 400);
  assert.equal((await submit(new Blob([new Uint8Array(5 * 1024 * 1024 + 1)]))).status, 400);
  assert.equal((await submit(PNG, "no-such-item")).status, 404);
  assert.deepEqual(await readdir(photosFolder), []);

  assert.equal((await submit(PNG)).status, 201);
  const { image } = (await list("/requests")).find(({ personName }) => personName === "Photo Pia");
  assert.match(image, /^\/api\/photos\/[0-9a-f-]+\.png$/);
  const url = image.replace("/api", "");
  assert.equal((await send("GET", url)).status, 401);
  assert.equal((await send("GET", url, { as: cookie })).headers.get("content-type"), "image/png");
  const outside = await send("GET", "/photos/..%2F..%2Fetc%2Fpasswd", { as: cookie });
  assert.ok(outside.status >= 400);
});

test("requests and messages with missing or wrong details are refused", async () => {
  const { id: itemId } = await addItem("Item for wrong requests");
  const wrong = [
    { email: "nope" },
    { idNumber: config.idNumber.format ? "?" : "" },
    { phoneNumber: config.phoneNumber.format ? `${PERSON.phoneNumber}1` : "" },
    { name: " " },
    { description: "x".repeat(2001) },
  ];
  for (const change of wrong) {
    const body = form({ ...PERSON, itemId, ...change });
    assert.equal((await send("POST", "/requests", { body })).status, 400, JSON.stringify(change));
  }
  const message = { name: "Vi", email: "vi@example.com", subject: "Hi", message: "Hello" };
  const post = (body) => send("POST", "/messages", { body });
  assert.equal((await post({ ...message, message: { a: 1 } })).status, 400);
  assert.equal((await post({ ...message, id: "chosen", createdAt: "2000-01-01" })).status, 201);
  const [saved] = await list("/messages");
  assert.notEqual(saved.id, "chosen");
  assert.equal(new Date(saved.createdAt).getFullYear(), new Date().getFullYear());
  assert.equal((await send("DELETE", `/messages/${saved.id}`, { as: cookie })).status, 204);
  assert.deepEqual(await list("/messages"), []);
});

test("an item can be released once, even when two requests are approved together", async () => {
  const { id } = await addItem("Wanted by two");
  const requests = [await addRequest(id, "First Fe"), await addRequest(id, "Second Sam")];
  const approve = (request) => send("POST", `/requests/${request.id}/approve`, { as: cookie });

  const statuses = (await Promise.all(requests.map(approve))).map(({ status }) => status);
  assert.deepEqual(statuses.sort(), [204, 409]);

  const isListed = async (url) => (await list(url)).some((entry) => entry.title === "Wanted by two");
  assert.equal(await isListed("/public-items"), false);
  assert.equal(await isListed("/claimed-items"), true);

  const left = (await list("/requests")).find(({ title }) => title === "Wanted by two");
  assert.equal((await send("POST", `/requests/${left.id}/deny`, { as: cookie })).status, 204);
  assert.equal((await send("POST", `/requests/${left.id}/deny`, { as: cookie })).status, 404);
  const history = (await list("/history")).filter(({ title }) => title === "Wanted by two");
  assert.deepEqual(history.map(({ status }) => status), ["Claimed", "Unclaimed"]);
});

test("admins see everything a finder and a visitor filled in", async () => {
  const { id } = await addItem("Seen in full");
  const [mine, rival] = [await addRequest(id, "Asker Al"), await addRequest(id, "Rival Ro")];
  assert.equal(mine.email, PERSON.email);
  assert.equal(mine.phone, PERSON.phoneNumber);
  assert.equal(mine.schoolId, PERSON.idNumber);
  assert.equal(mine.description, PERSON.description);
  assert.deepEqual(mine.item, {
    description: ITEM.description,
    image: "",
    personName: ITEM.name,
    schoolId: ITEM.schoolId,
    isReleased: false,
  });

  await send("POST", `/requests/${mine.id}/approve`, { as: cookie });
  const left = (await list("/requests")).find((request) => request.id === rival.id);
  assert.equal(left.item.isReleased, true);
});

test("an item can't be found in the future", async () => {
  const body = form({ ...ITEM, dateFound: "2999-01-01" });
  assert.equal((await send("POST", "/items", { as: cookie, body })).status, 400);
});

test("a denied request leaves its item listed", async () => {
  const { id } = await addItem("Still here");
  const request = await addRequest(id, "Denied Dan");
  await send("POST", `/requests/${request.id}/deny`, { as: cookie });
  assert.ok((await list("/public-items")).some((item) => item.id === id));
});

test("an import adds every item, or none when one is wrong", async () => {
  const importItems = (items) => send("POST", "/items/import", { as: cookie, body: { items } });
  const count = async () => (await list("/items")).length;
  const start = await count();
  assert.equal((await importItems([ITEM, { ...ITEM, category: "Boats" }])).status, 400);
  assert.equal((await importItems([ITEM, { ...ITEM, dateFound: "2026-02-30" }])).status, 400);
  assert.equal(await count(), start);
  assert.equal((await importItems([ITEM, ITEM])).status, 201);
  assert.equal(await count(), start + 2);
  assert.equal((await list("/admin-log")).at(-1).action, "Imported items: 2");
});

test("other sites can't send anything", async () => {
  const headers = { "Sec-Fetch-Site": "cross-site" };
  assert.equal((await send("POST", "/logout", { as: cookie, headers })).status, 403);
  assert.equal((await send("GET", "/me", { as: cookie })).status, 200);
});

test("admins can change their password, which signs out their other browsers", async () => {
  const other = cookieFrom(await signIn(PASSWORD));
  const change = (current, password) =>
    send("POST", "/password", { as: cookie, body: { current, password } });
  assert.equal((await change("wrong password", "changed password")).status, 400);
  assert.equal((await change(PASSWORD, "short")).status, 400);
  assert.equal((await change(PASSWORD, "changed password")).status, 204);
  assert.equal((await send("GET", "/me", { as: cookie })).status, 200);
  assert.equal((await send("GET", "/me", { as: other })).status, 401);
  assert.equal((await change("changed password", PASSWORD)).status, 204);
});

// Changes the password and uses up the tries, so it stays last.
test("signing out, resetting the password and guessing", async () => {
  const loggedOut = cookieFrom(await signIn(PASSWORD));
  await send("POST", "/logout", { as: loggedOut });
  assert.equal((await send("GET", "/me", { as: loggedOut })).status, 401);

  const ask = (email) => send("POST", "/password-reset", { body: { email } });
  assert.equal((await ask("nobody@example.com")).status, 204);
  assert.equal(resetToken, undefined);
  assert.equal((await ask(EMAIL)).status, 204);

  const confirm = (token, password) =>
    send("POST", "/password-reset/confirm", { body: { token, password } });
  assert.equal((await confirm(resetToken, "short")).status, 400);
  assert.equal((await confirm("made-up", "a new password")).status, 400);
  assert.equal((await confirm(resetToken, "a new password")).status, 204);
  assert.equal((await confirm(resetToken, "another password")).status, 400);
  assert.equal((await send("GET", "/me", { as: cookie })).status, 401);
  assert.equal((await signIn(PASSWORD)).status, 401);
  assert.equal((await signIn("a new password")).status, 204);

  let status;
  for (let i = 0; i < 15 && status !== 429; i += 1) status = (await signIn("guess")).status;
  assert.equal(status, 429);
});
