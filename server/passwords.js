import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const KEY_LENGTH = 64;
const derive = (password, salt) =>
  promisify(scrypt)(password, salt, KEY_LENGTH, { N: 2 ** 16, r: 8, p: 1, maxmem: 2 ** 27 });

export const hashPassword = async (password) => {
  const salt = randomBytes(16);
  return `${salt.toString("base64")}:${(await derive(password, salt)).toString("base64")}`;
};

// Checking against no hash takes as long as a wrong password, so nobody can tell which emails exist.
export const isPassword = async (password, storedHash) => {
  const [salt, key] = (storedHash || ":").split(":").map((part) => Buffer.from(part, "base64"));
  const derived = await derive(password, salt);
  return key.length === KEY_LENGTH && timingSafeEqual(derived, key);
};

export const newToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token) => createHash("sha256").update(token).digest("hex");
