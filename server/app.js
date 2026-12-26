import express from "express";
import multer from "multer";
import { PHOTO_ERRORS } from "../src/constants/photos.js";
import { HttpError } from "./http-error.js";
import { createPhotoStore } from "./photos.js";
import { adminRoutes } from "./routes/admin.js";
import { publicRoutes } from "./routes/public.js";

const securityHeaders = (req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  });
  next();
};

// Browsers say where a request comes from. Only our own pages may change anything.
const refuseOtherSites = (req, res, next) => {
  const site = req.get("Sec-Fetch-Site");
  if (!["GET", "HEAD"].includes(req.method) && site && !["same-origin", "none"].includes(site)) {
    throw new HttpError(403, "This request came from another site.");
  }
  next();
};

const toHttpError = (error) => {
  if (error instanceof HttpError) return error;
  if (error instanceof multer.MulterError) {
    const isTooBig = error.code === "LIMIT_FILE_SIZE";
    return new HttpError(400, isTooBig ? PHOTO_ERRORS.size : "This form could not be read.");
  }
  // From Express itself, for example JSON that can't be read or a photo that doesn't exist.
  if (error.status >= 400 && error.status < 500) {
    return new HttpError(error.status, "This request could not be handled.");
  }
  return null;
};

// "sendResetLink" gets an email address and a token, and has to bring the link to that person.
// "limits" is how many tries one address gets per 15 minutes.
export const createApp = ({
  prisma,
  photos, // One of the places in photos.js
  sendResetLink,
  limits = { account: 20, submissions: 30 },
}) => {
  const app = express();
  app.disable("x-powered-by");
  app.use(securityHeaders);

  const context = { prisma, photos: createPhotoStore(photos), sendResetLink, limits };
  const api = express.Router();
  api.use(refuseOtherSites);
  api.use((req, res, next) => {
    res.set("Cache-Control", "private, no-cache"); // Ask again every time, so data is never stale
    next();
  });
  api.use(publicRoutes(context));
  api.use(adminRoutes(context));
  api.use(() => {
    throw new HttpError(404, "Not found.");
  });
  // Express recognises an error handler by its four parameters.
  // eslint-disable-next-line no-unused-vars
  api.use((error, req, res, next) => {
    const known = toHttpError(error);
    if (!known) console.error(`${req.method} ${req.path} failed:`, error);
    res
      .status(known?.status || 500)
      .json({ error: known?.message || "Something went wrong. Please try again." });
  });

  app.use("/api", api);
  return app;
};
