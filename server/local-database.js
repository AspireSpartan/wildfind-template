import { mkdir } from "node:fs/promises";
import net from "node:net";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const HOST = "127.0.0.1"; // Only this computer can connect

export const isLocalDatabaseRunning = (port) =>
  new Promise((resolve) => {
    const socket = net.connect({ host: HOST, port });
    socket.once("connect", () => resolve(true)).once("error", () => resolve(false));
    socket.once("connect", () => socket.destroy());
  });

// Runs PostgreSQL inside Node, so nothing has to be installed. "folder" keeps the data, and only
// one process may have it open: check isLocalDatabaseRunning first. Without one it stays in memory.
export const startLocalDatabase = async ({ folder, port }) => {
  if (folder) await mkdir(folder, { recursive: true });
  const db = await PGlite.create(folder);
  const server = new PGLiteSocketServer({ db, host: HOST, port, maxConnections: 20 });
  await server.start();
  return async () => {
    await server.stop();
    await db.close();
  };
};
