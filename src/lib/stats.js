export const STAT_KEYS = ["fitness", "learning", "focus", "social"];

/** @type {Record<string, string>} */
export const LEGACY_STAT_KEYS = {
  strength: "fitness",
  mind: "learning",
  discipline: "focus",
  charisma: "social",
};

export const STATS = {
  fitness: { label: "Fitness", description: "Exercise, movement, and physical self-care." },
  learning: { label: "Learning", description: "Studying, creativity, and problem solving." },
  focus: { label: "Focus", description: "Concentration, routines, and completing responsibilities." },
  social: { label: "Social", description: "Communication, relationships, and helping others." },
};

/** @param {unknown} value */
export function normalizeStats(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map((key) => Object.hasOwn(LEGACY_STAT_KEYS, key)
    ? LEGACY_STAT_KEYS[key] : key).filter((key) => STAT_KEYS.includes(key)))];
}

/** @param {unknown} history */
export function calculateStats(history) {
  const totals = Object.fromEntries(STAT_KEYS.map((key) => [key, 0]));
  if (!Array.isArray(history)) return totals;
  for (const entry of history) {
    if (entry?.status !== "completed") continue;
    for (const key of normalizeStats(entry.stats)) totals[key]++;
  }
  return totals;
}

export const RPG_STAT_KEYS = ["strength", "defense", "dexterity", "wisdom"];

/** @param {unknown} value */
function safeCount(value) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(value))) : 0;
}

/** @param {Record<string, number> | null | undefined} stats */
function normalizeTotals(stats) {
  return Object.fromEntries(STAT_KEYS.map((key) => {
    const legacy = Object.keys(LEGACY_STAT_KEYS).find((old) => LEGACY_STAT_KEYS[old] === key);
    return [key, Math.min(Number.MAX_SAFE_INTEGER, safeCount(stats?.[key]) + safeCount(legacy === undefined ? undefined : stats?.[legacy]))];
  }));
}

/**
 * @param {number} level
 * @param {Record<string, number> | null | undefined} stats
 */
export function calculateRpgStats(level, stats) {
  const base = Math.max(1, safeCount(level));
  const { fitness, learning, focus, social } = normalizeTotals(stats);
  /** @param {...number} values */
  const add = (...values) => Math.min(Number.MAX_SAFE_INTEGER, values.reduce((sum, value) => sum + value, 0));
  return {
    strength: add(base, fitness),
    defense: add(base, focus),
    dexterity: add(base, fitness, focus),
    wisdom: add(base, learning, social),
  };
}

const MONSTERS = ["Slime", "Goblin", "Wraith", "Dragon"];
const OFFSETS = [2, 2, 1, 0];

/** @param {number} stage */
function requirementsFor(stage) {
  const base = Math.floor(stage / 3);
  const remainder = stage % 3;
  return STAT_KEYS.map((key, index) => ({
    key,
    need: base + Math.floor((remainder + OFFSETS[index]) / 3),
  })).filter((requirement) => requirement.need > 0);
}

/** @param {Record<string, number> | null | undefined} stats */
export function storyProgress(stats) {
  const totals = normalizeTotals(stats);
  /** @param {number} stage */
  const defeated = (stage) => requirementsFor(stage).every(({ key, need }) => totals[key] >= need);
  let low = 0;
  let high = Number.MAX_SAFE_INTEGER;
  while (low < high) {
    const mid = low + Math.ceil((high - low) / 2);
    if (defeated(mid)) low = mid;
    else high = mid - 1;
  }
  const stage = Math.min(low + 1, Number.MAX_SAFE_INTEGER);
  const requirements = requirementsFor(stage).map(({ key, need }) => ({
    key, need, have: totals[key],
  }));
  return {
    stage,
    monster: MONSTERS[(stage - 1) % MONSTERS.length],
    requirements,
  };
}
