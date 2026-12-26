import assert from "node:assert/strict";
import test from "node:test";
import { itemsFromCsv, recordsToCsv } from "../src/services/item-csv.js";
import { parseCsv, toCsv } from "../src/utils/csv.js";
import { config } from "../wildfind.config.js";

const CATEGORIES = ["Electronics", "Documents & ID's"];
const HEADER = `Item Name,Item Category,Date Found,Location,Item Description,Name,${config.idNumber.label}`;

test("cells keep commas, quotes, line breaks and accents", () => {
  const rows = [["a,b", 'say "hi"', "two\nlines", "Niño", ""]];
  assert.deepEqual(parseCsv(toCsv(rows)), rows);
});

test("text that looks like a formula is made harmless, and comes back unchanged", () => {
  const text = '=HYPERLINK("http://example.com")';
  assert.ok(toCsv([[text]]).includes("'=HYPERLINK"));
  assert.deepEqual(parseCsv(toCsv([[text]])), [[text]]);
});

test("reads items, ignoring blank rows and the case of a category", () => {
  const csv = `${HEADER}\r\nPhone,electronics,1/5/2026,Gym,Black,Ana,12-3456-789\r\n,,,,,,\r\n`;
  assert.deepEqual(itemsFromCsv(csv, CATEGORIES), {
    items: [
      {
        itemName: "Phone",
        category: "Electronics",
        dateFound: "2026-01-05",
        location: "Gym",
        description: "Black",
        name: "Ana",
        schoolId: "12-3456-789",
      },
    ],
    skipped: 0,
    errors: [],
  });
});

test("explains missing columns and bad rows", () => {
  assert.match(itemsFromCsv("Item Name\nPhone", CATEGORIES).errors[0], /Missing columns: .*Location/);
  const { items, errors } = itemsFromCsv(
    `${HEADER}\nPhone,Toys,2026-02-30,Gym,,Ana,1`,
    CATEGORIES
  );
  assert.equal(items.length, 0);
  assert.match(errors[0], /^Row 2: Item Description is empty.*Date Found.*Item Category/);
});

test("refuses an item found in the future", () => {
  const { errors } = itemsFromCsv(`${HEADER}\nPhone,Electronics,2999-01-01,Gym,Black,Ana,1`, CATEGORIES);
  assert.match(errors[0], /Date Found is in the future/);
});

test("importing an exported file adds nothing", () => {
  const csv = recordsToCsv([{ id: "-Oabc", title: "Phone", status: "Unclaimed" }]);
  assert.deepEqual(itemsFromCsv(csv, CATEGORIES), { items: [], skipped: 1, errors: [] });
});
