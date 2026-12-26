import express, { Router } from "express";
import { MAX_IMPORT_ROWS } from "../../src/services/item-csv.js";
import { HttpError } from "../http-error.js";
import { limitTo } from "../limits.js";
import { hashPassword, isPassword } from "../passwords.js";
import { photoForm } from "../photos.js";
import { toItemRecord, toRequestRecord } from "../records.js";
import { endOtherSessions, requireAdmin } from "../sessions.js";
import { readItem, readPassword } from "../validate.js";

const logEntry = ({ admin }, action) => ({
  data: { action, adminName: admin.name, adminId: admin.id },
});

const itemData = ({ itemName, name, schoolId, ...details }) => ({
  ...details,
  title: itemName,
  finderName: name,
  finderSchoolId: schoolId,
});

// Everything that needs an admin. Closed requests and the admin log have no route that changes
// or deletes them, so not even an admin can rewrite the history.
export const adminRoutes = ({ prisma, photos, limits }) => {
  const router = Router();
  router.use(requireAdmin(prisma)); // Must stay first: it protects every route below

  const requestsWith = async (status, orderBy) => {
    const requests = await prisma.request.findMany({
      where: { status },
      include: { item: true },
      orderBy,
    });
    return requests.map(toRequestRecord);
  };

  router.get("/me", (req, res) => res.json(req.admin));

  // A wrong password is a 400, because a 401 tells the app that the session has ended.
  router.post("/password", limitTo(limits.account), express.json({ limit: "20kb" }), async (req, res) => {
    const password = readPassword(req.body);
    const { id } = req.admin;
    const { passwordHash } = await prisma.admin.findUnique({ where: { id } });
    if (!(await isPassword(String(req.body?.current ?? ""), passwordHash))) {
      throw new HttpError(400, "Your current password is not correct.");
    }
    const newHash = await hashPassword(password);
    await prisma.$transaction(async (tx) => {
      await tx.admin.update({ where: { id }, data: { passwordHash: newHash } });
      await tx.passwordReset.deleteMany({ where: { adminId: id } });
      await endOtherSessions(tx, req);
    });
    res.status(204).end();
  });

  router.get("/items", async (req, res) => {
    const items = await prisma.item.findMany({
      where: { status: "UNCLAIMED" },
      orderBy: { createdAt: "asc" },
    });
    res.json(items.map(toItemRecord));
  });
  router.get("/claimed-items", async (req, res) =>
    res.json(await requestsWith("APPROVED", { closedAt: "asc" }))
  );
  router.get("/requests", async (req, res) =>
    res.json(await requestsWith("PENDING", { createdAt: "desc" }))
  );
  router.get("/history", async (req, res) =>
    res.json(await requestsWith({ not: "PENDING" }, { closedAt: "asc" }))
  );
  router.get("/messages", async (req, res) =>
    res.json(await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }))
  );
  router.get("/admin-log", async (req, res) =>
    res.json(
      await prisma.adminLog.findMany({ omit: { adminId: true }, orderBy: { createdAt: "asc" } })
    )
  );
  router.get("/photos/:name", (req, res) => photos.send(res, req.params.name));

  router.post("/items", photoForm, async (req, res) => {
    const data = itemData(readItem(req.body));
    await photos.saveWith(req.file, (photo) =>
      prisma.$transaction([
        prisma.item.create({ data: { ...data, photo } }),
        prisma.adminLog.create(logEntry(req, "Reported an item")),
      ])
    );
    res.status(201).end();
  });

  // Adds all of the items, or none of them when one has a mistake.
  router.post("/items/import", express.json({ limit: "5mb" }), async (req, res) => {
    const items = req.body?.items;
    if (!Array.isArray(items) || items.length === 0 || items.length > MAX_IMPORT_ROWS) {
      throw new HttpError(400, `Please import 1 to ${MAX_IMPORT_ROWS} items at a time.`);
    }
    const data = items.map((item) => itemData(readItem(item)));
    await prisma.$transaction([
      prisma.item.createMany({ data }),
      prisma.adminLog.create(logEntry(req, `Imported items: ${items.length}`)),
    ]);
    res.status(201).end();
  });

  // Only one of two admins answering the same request at once gets past this.
  const closeRequest = async (tx, id, status) => {
    const { count } = await tx.request.updateMany({
      where: { id, status: "PENDING" },
      data: { status, closedAt: new Date() },
    });
    if (count === 0) throw new HttpError(404, "This request was already answered.");
  };

  router.post("/requests/:id/deny", async (req, res) => {
    await prisma.$transaction(async (tx) => {
      await closeRequest(tx, req.params.id, "DENIED");
      await tx.adminLog.create(logEntry(req, "Denied a request"));
    });
    res.status(204).end();
  });

  router.post("/requests/:id/approve", async (req, res) => {
    await prisma.$transaction(async (tx) => {
      await closeRequest(tx, req.params.id, "APPROVED");
      const { count } = await tx.item.updateMany({
        where: { requests: { some: { id: req.params.id } }, status: "UNCLAIMED" },
        data: { status: "CLAIMED" },
      });
      if (count === 0) {
        throw new HttpError(
          409,
          "This item was already released to someone else. Please deny this request."
        );
      }
      await tx.adminLog.create(logEntry(req, "Approved"));
    });
    res.status(204).end();
  });

  router.delete("/messages/:id", async (req, res) => {
    await prisma.$transaction(async (tx) => {
      const { count } = await tx.contactMessage.deleteMany({ where: { id: req.params.id } });
      if (count > 0) await tx.adminLog.create(logEntry(req, "Deleted a message"));
    });
    res.status(204).end();
  });

  return router;
};
