import assert from "node:assert/strict";
import test from "node:test";
import { claimedByCategory, statusTrends } from "../src/features/admin/home/chart-data.js";

test("status trends count each day, including today, and leave out older ones", () => {
  const at = (day, status) => ({ status, timestamp: new Date(2026, 0, day, 9).toISOString() });
  const history = [at(2, "Claimed"), at(3, "Claimed"), at(3, "Unclaimed"), at(1, "Claimed")];
  const requests = [at(3, "Pending"), { status: "Pending", timestamp: "" }];
  const trends = statusTrends(history, requests, 2, new Date(2026, 0, 3, 23));

  assert.deepEqual(trends.days, [new Date(2026, 0, 2), new Date(2026, 0, 3)]);
  assert.deepEqual(trends.claimed, [1, 1]);
  assert.deepEqual(trends.pending, [0, 1]);
  assert.deepEqual(trends.denied, [0, 1]);
});

test("claimed by category compares claimed items with all items found that year", () => {
  const item = (category, date) => ({ category, date });
  const rows = claimedByCategory(
    [item("Bags", "2026-03-01"), item("Bags", "2026-03-02"), item("Old name", "2026-01-01")],
    [item("Bags", "2026-02-01"), item("Bags", "2025-12-31")],
    ["Bags", "Electronics"],
    2026
  );
  assert.deepEqual(rows, [
    { name: "Bags", claimed: 1, total: 3, percentage: 33 },
    { name: "Electronics", claimed: 0, total: 0, percentage: 0 },
    { name: "Old name", claimed: 0, total: 1, percentage: 0 },
  ]);
});
