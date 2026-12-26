import { CATEGORY_NAMES } from "../src/constants/categories.js";
import { isDate, isEmail, isFutureDate, matchesFormat, MIN_PASSWORD_LENGTH } from "../src/utils/validation.js";
import { config } from "../wildfind.config.js";
import { HttpError } from "./http-error.js";

const text = (label, max, isValid = () => true) => (value) => {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) throw new HttpError(400, `${label} is missing.`);
  if (trimmed.length > max) throw new HttpError(400, `${label} is longer than ${max} characters.`);
  if (!isValid(trimmed)) throw new HttpError(400, `${label} is not valid.`);
  return trimmed;
};

const formatted = ({ label, format }) => text(label, 50, (value) => matchesFormat(value, format));

// Returns only the listed fields, trimmed and checked, so nothing else reaches the database.
const reader = (fields) => (body) =>
  Object.fromEntries(Object.entries(fields).map(([name, read]) => [name, read(body?.[name])]));

export const readItem = reader({
  itemName: text("Item name", 200),
  category: text("Item category", 100, (name) => CATEGORY_NAMES.includes(name)),
  dateFound: text("Date found", 10, (value) => isDate(value) && !isFutureDate(value)),
  location: text("Location", 500),
  description: text("Item description", 2000),
  name: text("Name", 100),
  schoolId: text(config.idNumber.label, 50),
});

export const readRequest = reader({
  itemId: text("Item", 100),
  name: text("Name", 100),
  idNumber: formatted(config.idNumber),
  email: text("Email", 200, isEmail),
  phoneNumber: formatted(config.phoneNumber),
  description: text("Item description", 2000),
});

// A new password, exactly as typed.
export const readPassword = (body) => {
  const password = String(body?.password ?? "");
  if (password.length < MIN_PASSWORD_LENGTH || password.length > 200) {
    throw new HttpError(400, `Please use ${MIN_PASSWORD_LENGTH} to 200 characters.`);
  }
  return password;
};

export const readMessage = reader({
  name: text("Name", 100),
  email: text("Email", 200, isEmail),
  subject: text("Subject", 200),
  message: text("Message", 2000),
});
