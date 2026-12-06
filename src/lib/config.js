/* ============================================================
   EINSTELLUNGEN: hier kannst du alles Wichtige anpassen
   ============================================================ */

import { STAT_KEYS, STATS } from "./stats.js";

/** @typedef {import("./types.js").QuestKind} QuestKind */
/** @typedef {import("./types.js").Rarity} Rarity */

// Quest-Arten. Name, Symbol und Basis-XP lassen sich hier ändern.
export const KINDS = {
  side: {
    label: "Side Quest",
    short: "Side",
    icon: "⛳",
    baseXp: 10,
    blurb: "A quick win for today. Roll as often as you like.",
  },
  main: {
    label: "Main Quest",
    short: "Main",
    icon: "⚒️",
    baseXp: 40,
    blurb: "A bigger task that takes a few days.",
  },
  odyssey: {
    label: "Odyssey",
    short: "Odyssey",
    icon: "🔱",
    baseXp: 150,
    blurb: "A multi-week journey that moves your life forward.",
  },
};
/** @type {QuestKind[]} */
export const KIND_KEYS = ["side", "main", "odyssey"];
/** @type {QuestKind[]} */
export const ACTIVE_ORDER = ["odyssey", "main", "side"];

// Seltenheit: mult = XP-Faktor, weight = wie oft sie beim Rollen vorkommt
export const RARITIES = {
  common: { label: "Common", mult: 1, weight: 50, color: "#51d98b" },
  rare: { label: "Rare", mult: 1.5, weight: 30, color: "#4cc9f0" },
  epic: { label: "Epic", mult: 2.5, weight: 15, color: "#b86bff" },
  legendary: { label: "Legendary", mult: 4, weight: 5, color: "#ffb703" },
  mythic: { label: "Mythic", mult: 6, weight: 1, color: "#ff4de3" },
};
/** @type {Rarity[]} */
export const RARITY_KEYS = ["common", "rare", "epic", "legendary", "mythic"];

// So viele Optionen siehst du pro Wurf höchstens (1 + 2 weitere)
export const MAX_OFFERS = 3;

// Das braucht es, um Odyssey-Quests freizuschalten
export const ODYSSEY_UNLOCK = { level: 5, sides: 10, mains: 3 };

// Gewichtung beim Rollen (keine harten Regeln, nur Wahrscheinlichkeiten)
export const NEVER_DRAWN_BOOST = 2; // noch nie gezogene Quests: doppelt so wahrscheinlich
export const REPEAT_PENALTY = 0.98; // direkt nach dem Ziehen: Gewicht sinkt um 98 %
export const REPEAT_RECOVERY = 0.6; // pro weiterem Wurf erholt sich das Gewicht
export const FREQUENCY_PENALTY = 0.5; // je öfter gezogen als die anderen, desto seltener

/** @type {[number, string][]} */
export const TITLES = [
  [1, "Wanderer"],
  [3, "Apprentice"],
  [5, "Adventurer"],
  [8, "Pathfinder"],
  [12, "Champion"],
  [16, "Hero"],
  [20, "Legend"],
];

// KI-Anbindung (direkt aus dem Browser, mit deinem eigenen API-Key)
export const API_URL = "https://api.anthropic.com/v1/messages";
export const AI_MODEL = "claude-haiku-5-5"; // klein, schnell und günstig
export const AI_EFFORT = "low"; // "low" = schnell; "medium" = etwas durchdachter

// Speicherschlüssel im Browser (localStorage). Nicht ändern, sonst sind alte Daten weg!
export const SAVE_KEY = "weekly-main-quest-v3";
export const KEY_STORE = "questborn-api-key";
export const CTX_STORE = "questborn-ai-context";
export const INTEREST_STORE = "questborn-interests";
export const IDEA_MEMORY_STORE = "questborn-idea-memory";

export const REWARDS = ["Enjoy a favorite treat", "Take guilt-free time to rest", "Buy yourself a cake", "Make time for a favorite hobby", "Plan a relaxing day off if you can"];

// Vorschläge für "Already did it?"
export const DAILY_TASKS = ["Dishwasher", "Tidy up", "Laundry", "Shower", "Shave", "Clean Kitchen", "Grocery Shopping", "Prepare Food", "Cook"];

// Anzeige der Werte
export const STAT_ICONS = { fitness: "💪", learning: "📖", focus: "🔥", social: "🤝" };
export const RPG_STATS = {
  strength: { label: "Strength", icon: "⚔️", source: "Level + Fitness" },
  defense: { label: "Defense", icon: "🛡️", source: "Level + Focus" },
  dexterity: { label: "Dexterity", icon: "🏹", source: "Level + Fitness + Focus" },
  wisdom: { label: "Wisdom", icon: "🔮", source: "Level + Learning + Social" },
};
export const STAT_GUIDE = STAT_KEYS.map((key) => `${key} (${STATS[key].description})`).join(", ");

export const STATUS_LABEL = {
  active: "In progress",
  completed: "Completed",
  abandoned: "Abandoned",
};
