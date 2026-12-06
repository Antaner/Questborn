/* ============================================================
   Hilfsfunktionen für XP, Level und Freischaltung
   ============================================================ */

import { KINDS, RARITIES, TITLES, ODYSSEY_UNLOCK } from "./config.js";

/** @typedef {import("./types.js").HistoryEntry} HistoryEntry */
/** @typedef {import("./types.js").QuestKind} QuestKind */

/**
 * @param {keyof typeof KINDS} kind
 * @param {keyof typeof RARITIES} rarity
 */
export const xpFor = (kind, rarity) =>
  Math.round(KINDS[kind].baseXp * RARITIES[rarity].mult);

// XP, die für den Aufstieg von diesem Level zum nächsten nötig sind
/** @param {number} level */
export const xpToNext = (level) => 50 + 30 * (level - 1);

/** @param {number} total */
export function levelInfo(total) {
  let level = 1;
  let rest = total;
  while (rest >= xpToNext(level)) {
    rest -= xpToNext(level);
    level++;
  }
  return { level, into: rest, need: xpToNext(level) };
}

/** @param {number} level */
export function titleFor(level) {
  let title = TITLES[0][1];
  for (const [min, name] of TITLES) if (level >= min) title = name;
  return title;
}

// XP und Zähler werden immer aus dem Quest Log berechnet
/** @param {HistoryEntry[]} h */
export const totalXpOf = (h) =>
  h
    .filter((x) => x.status === "completed")
    .reduce((sum, x) => sum + (x.xp ?? 0), 0);

/**
 * @param {HistoryEntry[]} h
 * @param {QuestKind} kind
 */
export const countDone = (h, kind) =>
  h.filter((x) => x.status === "completed" && x.kind === kind).length;

/**
 * @param {HistoryEntry[]} h
 * @param {number} level
 */
export function odysseyReqs(h, level) {
  return [
    {
      label: `Reach level ${ODYSSEY_UNLOCK.level}`,
      have: level,
      need: ODYSSEY_UNLOCK.level,
    },
    {
      label: `Complete ${ODYSSEY_UNLOCK.sides} ${KINDS.side.label}s`,
      have: countDone(h, "side"),
      need: ODYSSEY_UNLOCK.sides,
    },
    {
      label: `Complete ${ODYSSEY_UNLOCK.mains} ${KINDS.main.label}s`,
      have: countDone(h, "main"),
      need: ODYSSEY_UNLOCK.mains,
    },
  ];
}

/**
 * @param {HistoryEntry[]} h
 * @param {number} level
 */
export const isUnlocked = (h, level) =>
  odysseyReqs(h, level).every((r) => r.have >= r.need);
