import { postForm, postJson } from "./api";

// Saves an item that was handed in, with its photo if there is one.
export const reportItem = (details, photo) => postForm("/items", details, photo);

// Saves many items at once, each with the same details as the report form but no photo.
export const importItems = (items) => postJson("/items/import", { items });
