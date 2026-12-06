import { test } from "node:test";
import assert from "node:assert/strict";
import { groupQuestHistory } from "./log-groups.js";

const local = (year, month, day, hour = 0, minute = 0) => new Date(year, month - 1, day, hour, minute).toISOString();

test("groups by local calendar boundaries, including a week spanning months", () => {
  const now = new Date(2026, 8, 2, 12); // Wednesday; Monday is in August
  const history = [
    { id: "today", status: "completed", endedAt: local(2026, 9, 2) },
    { id: "monday", status: "abandoned", endedAt: local(2026, 8, 31) },
    { id: "sunday", status: "active", acceptedAt: local(2026, 8, 30, 23, 59) },
    { id: "future", status: "active", acceptedAt: local(2026, 9, 3) },
    { id: "later-today", status: "active", acceptedAt: local(2026, 9, 2, 23) },
  ];
  const groups = groupQuestHistory(history, now);
  assert.deepEqual(groups.map(({ label, entries }) => [label, entries.map(({ id }) => id)]), [
    ["Future", ["future"]], ["Today", ["today", "later-today"]],
    ["This week", ["monday"]], ["This month", []], ["Earlier", ["sunday"]], ["Undated", []],
  ]);
});

test("separates week and month boundaries and totals completed entries only", () => {
  const now = new Date(2026, 6, 15, 12);
  const history = [
    { id: 1, status: "completed", endedAt: local(2026, 7, 13), stats: ["mind", "learning", "strength"] },
    { id: 2, status: "abandoned", endedAt: local(2026, 7, 13), stats: ["focus"] },
    { id: 3, status: "active", acceptedAt: local(2026, 7, 1), endedAt: local(2026, 7, 15), stats: ["social"] },
    { id: 4, status: "completed", endedAt: local(2026, 6, 30, 23, 59), stats: ["social"] },
    { id: 5, status: "completed", acceptedAt: local(2026, 7, 15), stats: ["focus"] },
    { id: 6, status: "abandoned", endedAt: "invalid" },
    { id: 7, status: "active", acceptedAt: null },
  ];
  const groups = groupQuestHistory(history, now);
  assert.deepEqual(groups.map(({ label, entries }) => [label, entries.map(({ id }) => id)]), [
    ["Today", []], ["This week", [1, 2]], ["This month", [3]], ["Earlier", [4]], ["Undated", [5, 6, 7]],
  ]);
  assert.deepEqual(groups[1].stats, { fitness: 1, learning: 1, focus: 0, social: 0 });
  assert.deepEqual(groups[4].stats, { fitness: 0, learning: 0, focus: 1, social: 0 });
});

test("Monday starts a new week and missing history yields empty groups", () => {
  const now = new Date(2026, 6, 6, 12);
  const groups = groupQuestHistory([{ status: "active", acceptedAt: local(2026, 7, 5, 23, 59) }], now);
  assert.equal(groups[1].entries.length, 0);
  assert.equal(groups[2].entries.length, 1);
  assert.ok(groupQuestHistory(null, now).every(({ entries }) => entries.length === 0));
});