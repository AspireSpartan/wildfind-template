import assert from "node:assert/strict";
import test from "node:test";
import { fillFormat } from "../src/utils/format.js";
import { matchesFormat } from "../src/utils/validation.js";

test("a format fills in everything except the digits", () => {
  assert.equal(fillFormat("1", "##-####-###"), "1");
  assert.equal(fillFormat("123", "##-####-###"), "12-3");
  assert.equal(fillFormat("12-3456-7890", "##-####-###"), "12-3456-789");
  assert.equal(fillFormat("", "63####"), "");
  assert.equal(fillFormat("639123", "63####"), "639123");
  assert.equal(fillFormat("+1 (555) 1234", "+1 (###) ####"), "+1 (555) 1234");
  assert.equal(fillFormat("AB 12", ""), "AB 12");
});

test("a phone number comes out the same however it is typed or pasted", () => {
  const format = "63##########";
  const type = (text) =>
    [...text].reduce((value, key) => fillFormat(value + key, format).slice(0, format.length), "");
  for (const text of ["639171234567", "+639171234567", "09171234567", "9171234567"]) {
    assert.equal(type(text), "639171234567", `typing ${text}`);
    assert.equal(fillFormat(text, format), "639171234567", `pasting ${text}`);
  }
});

test("what stands before the first digit can be deleted", () => {
  assert.equal(fillFormat("6", "63####"), "6");
  assert.equal(fillFormat("+1 ", "+1 (###) ####"), "+1 ");
  assert.equal(fillFormat("abc", "63####"), "");
});

test("deleting the last digit of a format works", () => {
  assert.equal(fillFormat("12-", "##-####-###"), "12");
});

test("only complete values match a format", () => {
  assert.ok(matchesFormat("12-3456-789", "##-####-###"));
  assert.ok(!matchesFormat("12-3456-78", "##-####-###"));
  assert.ok(!matchesFormat("1234567890-", "##-####-###"));
  assert.ok(matchesFormat("anything", ""));
});
