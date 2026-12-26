// The app and the server both check photos against these.
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const PHOTO_ERRORS = {
  type: "Please choose a JPG, PNG, WebP or GIF image.",
  size: "Please choose an image smaller than 5 MB.",
};
