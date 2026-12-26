import express, { Router } from "express";
import { HttpError } from "../http-error.js";
import { limitTo } from "../limits.js";
import { hashPassword, hashToken, isPassword, newToken } from "../passwords.js";
import { photoForm } from "../photos.js";
import { PUBLIC_ITEM_FIELDS, toPublicItem } from "../records.js";
import { endSession, startSession } from "../sessions.js";
import { readMessage, readPassword, readRequest } from "../validate.js";

const RESET_MS = 60 * 60 * 1000;

// Everything a visitor can do without signing in.
export const publicRoutes = ({ prisma, photos, sendResetLink, limits }) => {
  const router = Router();
  const json = express.json({ limit: "20kb" });
  const accountLimit = limitTo(limits.account);
  const submissionLimit = limitTo(limits.submissions);

  router.get("/public-items", async (req, res) => {
    const items = await prisma.item.findMany({
      where: { status: "UNCLAIMED" },
      select: PUBLIC_ITEM_FIELDS,
      orderBy: { createdAt: "asc" },
    });
    res.json(items.map(toPublicItem));
  });

  router.post("/requests", submissionLimit, photoForm, async (req, res) => {
    const { itemId, name, idNumber, email, phoneNumber, description } = readRequest(req.body);
    const item = await prisma.item.findFirst({ where: { id: itemId, status: "UNCLAIMED" } });
    if (!item) throw new HttpError(404, "This item is no longer available.");

    await photos.saveWith(req.file, (photo) =>
      prisma.request.create({
        data: { itemId, name, schoolId: idNumber, email, phone: phoneNumber, description, photo },
      })
    );
    res.status(201).end();
  });

  router.post("/messages", submissionLimit, json, async (req, res) => {
    await prisma.contactMessage.create({ data: readMessage(req.body) });
    res.status(201).end();
  });

  router.post("/login", accountLimit, json, async (req, res) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const admin = await prisma.admin.findUnique({ where: { email } });
    const isCorrect = await isPassword(String(req.body?.password ?? ""), admin?.passwordHash);
    if (!isCorrect) throw new HttpError(401, "Invalid email or password. Please try again.");
    await startSession(prisma, req, res, admin.id);
    res.status(204).end();
  });

  router.post("/logout", async (req, res) => {
    await endSession(prisma, req, res);
    res.status(204).end();
  });

  // Answers the same whether or not the email has an account.
  router.post("/password-reset", accountLimit, json, async (req, res) => {
    const email = String(req.body?.email ?? "").trim().toLowerCase();
    const admin = await prisma.admin.findUnique({ where: { email } });
    if (admin) {
      const token = newToken();
      await prisma.passwordReset.deleteMany({ where: { adminId: admin.id } });
      await prisma.passwordReset.create({
        data: {
          tokenHash: hashToken(token),
          adminId: admin.id,
          expiresAt: new Date(Date.now() + RESET_MS),
        },
      });
      await sendResetLink(email, token);
    }
    res.status(204).end();
  });

  router.post("/password-reset/confirm", accountLimit, json, async (req, res) => {
    const password = readPassword(req.body);
    const tokenHash = hashToken(String(req.body?.token ?? ""));
    const passwordHash = await hashPassword(password);

    await prisma.$transaction(async (tx) => {
      const reset = await tx.passwordReset.findUnique({ where: { tokenHash } });
      // Deleting it is what uses the link up, so of two tries at once only one counts it.
      const { count } = await tx.passwordReset.deleteMany({
        where: { tokenHash, expiresAt: { gt: new Date() } },
      });
      if (count === 0) {
        throw new HttpError(400, "This link has expired or was already used. Please ask for a new one.");
      }
      await tx.admin.update({ where: { id: reset.adminId }, data: { passwordHash } });
      await tx.session.deleteMany({ where: { adminId: reset.adminId } });
    });
    res.status(204).end();
  });

  return router;
};
