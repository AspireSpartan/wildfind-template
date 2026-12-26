import { config } from "../../wildfind.config.js";

export const CATEGORIES = config.categories;

// The server only accepts names from this list.
export const CATEGORY_NAMES = CATEGORIES.map(({ name }) => name);

export const emojiFor = (category) => CATEGORIES.find(({ name }) => name === category)?.emoji || "";
