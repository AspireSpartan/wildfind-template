import { rateLimit } from "express-rate-limit";

// Refuses an address that tries more than "limit" times in 15 minutes.
export const limitTo = (limit) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many tries. Please wait 15 minutes and try again." },
  });
