// Starts the whole app: database, server and pages, all on one address.
// With --dev the pages come from Vite and refresh while you edit. Otherwise they come from dist.
import { existsSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import express from "express";
import { ROUTES } from "../src/routes.js";
import { config } from "../wildfind.config.js";
import { createApp } from "./app.js";
import { DATA_MODE, PORT, ROOT } from "./config.js";
import { openDatabase } from "./database.js";

const DATA_PLACES = {
  local: "Data is kept on this computer, in the data folder.",
  cloud: "Data is kept in your Supabase project.",
};
const isDev = process.argv.includes("--dev");
const address = `http://localhost:${PORT}`;

// There is no email service yet, so the link is shown to whoever runs the app.
const showResetLink = (email, token) =>
  console.log(
    `\nPassword reset for ${email}. This link works once, for one hour:\n${address}${ROUTES.resetPassword}#${token}\n`
  );

const addPages = async (app, server) => {
  if (isDev) {
    const { createServer } = await import("vite");
    const vite = await createServer({ server: { middlewareMode: true, hmr: { server } } });
    app.use(vite.middlewares);
    return () => vite.close();
  }
  const dist = path.join(ROOT, "dist");
  if (!existsSync(dist)) throw new Error("The pages aren't built yet. Run: npm run build");
  app.use(express.static(dist));
  app.get("/{*page}", (req, res) => res.sendFile("index.html", { root: dist }));
  return async () => {};
};

const listen = (server) =>
  new Promise((resolve, reject) => {
    server.once("error", (error) =>
      reject(
        error.code === "EADDRINUSE"
          ? new Error(`Port ${PORT} is in use. Close the other program, or set PORT in .env.`)
          : error
      )
    );
    server.listen(PORT, "localhost", resolve); // Only this computer can connect
  });

const main = async () => {
  console.log(`Starting ${config.name}...`);
  const database = await openDatabase({ mustStart: true });
  let closePages = async () => {};
  const server = http.createServer();

  let isStopping = false;
  const stop = async (exitCode) => {
    if (isStopping) return;
    isStopping = true;
    server.close();
    server.closeAllConnections();
    await closePages();
    await database.close();
    process.exit(exitCode);
  };
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => stop(0));

  try {
    const app = createApp({
      prisma: database.prisma,
      photos: database.photos,
      sendResetLink: showResetLink,
    });
    server.on("request", app);
    closePages = await addPages(app, server);
    await listen(server);
    console.log(`${config.name} is running at ${address}\n${DATA_PLACES[DATA_MODE]}\nPress Ctrl+C to stop it.`);
    if ((await database.prisma.admin.count()) === 0) {
      console.log("There is no admin yet. To add one, run this in a second window: npm run add-admin");
    }
  } catch (error) {
    console.error(error.message);
    await stop(1);
  }
};

main().catch((error) => {
  console.error(error.stderr || error.message);
  process.exit(1);
});
