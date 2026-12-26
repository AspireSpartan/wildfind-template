import { MAX_PHOTO_BYTES, PHOTO_ERRORS, PHOTO_TYPES } from "../constants/photos";

// Returns an error message, or "" when the file is acceptable. The server checks the same.
export const imageError = (file) => {
  if (!PHOTO_TYPES.includes(file.type)) return PHOTO_ERRORS.type;
  if (file.size > MAX_PHOTO_BYTES) return PHOTO_ERRORS.size;
  return "";
};
