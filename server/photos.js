import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import multer from "multer";
import { MAX_PHOTO_BYTES, PHOTO_ERRORS } from "../src/constants/photos.js";
import { HttpError } from "./http-error.js";
import { openBucket } from "./supabase.js";

// Reads a form that can have one file, named "photo".
export const photoForm = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PHOTO_BYTES, files: 1, fields: 20, fieldSize: 20_000 },
}).single("photo");

const CONTENT_TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };
const PHOTO_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp|gif)$/;

// Looks at the file itself, because the type a browser sends can be made up.
const extensionOf = (bytes) => {
  const text = (start, end) => bytes.toString("latin1", start, end);
  if (text(0, 3) === "\xFF\xD8\xFF") return "jpg";
  if (text(0, 8) === "\x89PNG\r\n\x1A\n") return "png";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "webp";
  if (["GIF87a", "GIF89a"].includes(text(0, 6))) return "gif";
  throw new HttpError(400, PHOTO_ERRORS.type);
};

// Where photos can be kept. Each place can write, remove and send a photo by its name.
export const localPhotos = (folder) => ({
  write: async (name, bytes) => {
    await mkdir(folder, { recursive: true });
    await writeFile(path.join(folder, name), bytes);
  },
  remove: (name) => rm(path.join(folder, name), { force: true }),
  send: (res, name) => res.sendFile(name, { root: folder }),
});

export const supabasePhotos = (settings) => {
  const { bucket } = openBucket(settings);
  return {
    write: async (name, bytes, contentType) => {
      const { error } = await bucket.upload(name, bytes, { contentType });
      if (error) throw error;
    },
    remove: async (name) => {
      const { error } = await bucket.remove([name]);
      if (error) console.error(`The unused photo ${name} could not be removed:`, error.message);
    },
    send: async (res, name) => {
      const { data, error } = await bucket.download(name);
      if (error) throw new HttpError(404, "This photo could not be found.");
      res.type(path.extname(name)).send(Buffer.from(await data.arrayBuffer()));
    },
  };
};

export const createPhotoStore = (place) => ({
  // Saves the photo, if there is one, and passes its name to "saveRecord".
  // When that fails the photo is removed again.
  saveWith: async (file, saveRecord) => {
    if (!file) return saveRecord(null);
    const extension = extensionOf(file.buffer);
    const name = `${randomUUID()}.${extension}`; // Never the name it came with
    await place.write(name, file.buffer, CONTENT_TYPES[extension]);
    try {
      return await saveRecord(name);
    } catch (error) {
      await place.remove(name);
      throw error;
    }
  },
  send: (res, name) => {
    if (!PHOTO_NAME.test(name)) throw new HttpError(404, "This photo could not be found.");
    return place.send(res, name);
  },
});
