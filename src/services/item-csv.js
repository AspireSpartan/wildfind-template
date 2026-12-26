import { STATUS } from "../constants/status.js";
import { parseCsv, toCsv } from "../utils/csv.js";
import { isDate, isFutureDate } from "../utils/validation.js";
import { config } from "../../wildfind.config.js";

// The columns of an exported file. "field" is the name in a record.
// "detail" is the matching field of the report form, for the columns that are also imported.
const COLUMNS = [
  { title: "Record ID", field: "id" },
  { title: "Item Name", field: "title", detail: "itemName" },
  { title: "Item Category", field: "category", detail: "category" },
  { title: "Date Found", field: "date", detail: "dateFound" },
  { title: "Location", field: "location", detail: "location" },
  { title: "Item Description", field: "description", detail: "description" },
  { title: "Name", field: "personName", detail: "name" },
  { title: config.idNumber.label, field: "schoolId", detail: "schoolId" },
  { title: config.phoneNumber.label, field: "phone" },
  { title: "Email", field: "email" },
  { title: "Status", field: "status" },
  { title: "Timestamp", field: "timestamp" },
];
const IMPORTED = COLUMNS.filter(({ detail }) => detail);

export const MAX_IMPORT_ROWS = 500;

export const recordsToCsv = (records) =>
  toCsv([
    COLUMNS.map(({ title }) => title),
    ...records.map((record) => COLUMNS.map(({ field }) => record[field])),
  ]);

// Accepts 2026-01-31, and 1/31/2026 because Excel rewrites dates that way.
// Returns YYYY-MM-DD, or "" when it isn't a real date.
const toDate = (text) => {
  const slashed = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const date = slashed
    ? `${slashed[3]}-${slashed[1].padStart(2, "0")}-${slashed[2].padStart(2, "0")}`
    : text;
  return isDate(date) ? date : "";
};

// Reads items from a CSV file, in the shape the report form uses.
// Rows with a Record ID came from an export, so they are counted in "skipped" and not added
// again. "errors" lists every problem, and nothing should be imported when there is one.
export const itemsFromCsv = (text, categoryNames) => {
  const [header = [], ...rows] = parseCsv(text);
  const titles = header.map((title) => title.trim().toLowerCase());
  const position = (title) => titles.indexOf(title.toLowerCase());

  const missing = IMPORTED.filter(({ title }) => position(title) < 0).map(({ title }) => title);
  if (missing.length > 0) {
    return { items: [], skipped: 0, errors: [`Missing columns: ${missing.join(", ")}`] };
  }

  const items = [];
  const errors = [];
  let skipped = 0;

  rows.forEach((row, index) => {
    if (row.every((cell) => cell.trim() === "")) return;
    const cell = (title) => (row[position(title)] ?? "").trim();
    if (cell("Record ID")) {
      skipped += 1;
      return;
    }

    const problems = IMPORTED.filter(({ title }) => !cell(title)).map(
      ({ title }) => `${title} is empty`
    );
    const item = Object.fromEntries(IMPORTED.map(({ title, detail }) => [detail, cell(title)]));

    if (item.dateFound) {
      item.dateFound = toDate(item.dateFound);
      if (!item.dateFound) problems.push("Date Found must look like 2026-01-31");
      else if (isFutureDate(item.dateFound)) problems.push("Date Found is in the future");
    }
    if (item.category) {
      const typed = item.category.toLowerCase();
      item.category = categoryNames.find((name) => name.toLowerCase() === typed);
      if (!item.category) problems.push("Item Category isn't one of the app's categories");
    }
    const status = cell("Status");
    if (status && status !== STATUS.unclaimed) problems.push("only unclaimed items can be added");

    if (problems.length > 0) errors.push(`Row ${index + 2}: ${problems.join(", ")}`);
    else items.push(item);
  });

  if (items.length > MAX_IMPORT_ROWS) {
    errors.push(`Please import at most ${MAX_IMPORT_ROWS} items at a time`);
  }
  return { items, skipped, errors };
};
