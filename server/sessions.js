import { HttpError } from "./http-error.js";
import { hashToken, newToken } from "./passwords.js";

const COOKIE = "wildfind_session";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

// Scripts on the page can't read the cookie, and other sites can't make a browser send it.
const cookieOptions = (req) => ({
  httpOnly: true,
  sameSite: "strict",
  secure: req.secure,
  path: "/api",
});

const tokenFrom = (req) =>
  (req.headers.cookie || "")
    .split("; ")
    .find((cookie) => cookie.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);

export const startSession = async (prisma, req, res, adminId) => {
  const token = newToken();
  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      adminId,
      expiresAt: new Date(Date.now() + SESSION_MS),
    },
  });
  res.cookie(COOKIE, token, { ...cookieOptions(req), maxAge: SESSION_MS });
};

export const endSession = async (prisma, req, res) => {
  const token = tokenFrom(req);
  if (token) await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  res.clearCookie(COOKIE, cookieOptions(req));
};

// Signs an admin out everywhere except in the browser that sent this request.
export const endOtherSessions = (tx, req) =>
  tx.session.deleteMany({
    where: { adminId: req.admin.id, tokenHash: { not: hashToken(tokenFrom(req)) } },
  });

// Lets only signed-in admins through, and puts who it is in req.admin.
export const requireAdmin = (prisma) => async (req, res, next) => {
  const token = tokenFrom(req);
  const session =
    token &&
    (await prisma.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { admin: { select: { id: true, name: true, role: true } } },
    }));
  if (!session || session.expiresAt < new Date()) throw new HttpError(401, "Please sign in.");
  req.admin = session.admin;
  next();
};
