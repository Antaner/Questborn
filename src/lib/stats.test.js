import { test } from "node:test";
import assert from "node:assert/strict";
import { STAT_KEYS, RPG_STAT_KEYS, normalizeStats, calculateStats, calculateRpgStats, storyProgress } from "./stats.js";

test("normalizes missing, duplicate and unknown stats", () => {
  assert.deepEqual(normalizeStats(null), []);
  assert.deepEqual(normalizeStats(["mind", "learning", "learning", "unknown", "strength", "fitness", "discipline", "focus", "charisma", "social", null]), ["learning", "fitness", "focus", "social"]);
});

test("only valid stats in completed history contribute", () => {
  const history = [
    { status: "completed", stats: ["learning", "learning", "fitness", "mind"] },
    { status: "active", stats: ["strength"] },
    { status: "abandoned", stats: ["charisma"] },
    { status: "completed" },
  ];
  assert.deepEqual(calculateStats(history), { fitness: 1, learning: 1, focus: 0, social: 0 });
  history[0].status = "abandoned";
  assert.equal(calculateStats(history).learning, 0);
});

test("retained completed log entries preserve legacy stats after normalization", () => {
  const history = [
    { status: "completed", stats: normalizeStats(["strength", "mind", "discipline", "charisma", "fitness"]) },
    { status: "completed", stats: ["mind", "learning"] },
    { status: "active", stats: ["strength"] },
  ];
  assert.deepEqual(calculateStats(history), { fitness: 1, learning: 2, focus: 1, social: 1 });
});

test("legacy story totals are preserved", () => {
  const legacy = { strength: 3, mind: 5, discipline: 2, charisma: 4 };
  assert.deepEqual(storyProgress(legacy), storyProgress({ fitness: 3, learning: 5, focus: 2, social: 4 }));
  assert.deepEqual(STAT_KEYS, ["fitness", "learning", "focus", "social"]);
});

test("RPG stats derive from level and current IRL totals", () => {
  assert.deepEqual(RPG_STAT_KEYS, ["strength", "defense", "dexterity", "wisdom"]);
  assert.deepEqual(calculateRpgStats(3, { fitness: 2, learning: 4, focus: 1, social: 3 }),
    { strength: 5, defense: 4, dexterity: 6, wisdom: 10 });
  assert.deepEqual(calculateRpgStats(3, { strength: 2, mind: 4, discipline: 1, charisma: 3 }),
    { strength: 5, defense: 4, dexterity: 6, wisdom: 10 });
  assert.deepEqual(calculateRpgStats(0, { fitness: -3, learning: NaN, focus: Infinity }),
    { strength: 1, defense: 1, dexterity: 1, wisdom: 1 });
  assert.equal(calculateRpgStats(2.9, { fitness: 1, strength: 2 }).strength, 5);
  assert.equal(calculateRpgStats(Number.MAX_SAFE_INTEGER, { fitness: 2 }).strength, Number.MAX_SAFE_INTEGER);
});

test("story progresses with varied stats, not just one", () => {
  const initial = storyProgress({});
  assert.equal(initial.stage, 1);
  const narrow = storyProgress({ fitness: 100 });
  const balanced = storyProgress({ fitness: 3, learning: 3, focus: 3, social: 3 });
  assert.ok(balanced.stage > narrow.stage);
  assert.ok(balanced.requirements.some(({ have, need }) => have < need));
});