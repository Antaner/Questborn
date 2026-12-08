/* ============================================================
   Spielstand: Quests, Quest Log und alles, was damit passiert.
   Alle Komponenten importieren `game` und lesen/ändern es direkt.
   ============================================================ */

import { normalizeStats, calculateStats, calculateRpgStats } from "./stats.js";
import { groupQuestHistory } from "./log-groups.js";
import {
  KINDS,
  RARITIES,
  KIND_KEYS,
  ACTIVE_ORDER,
  MAX_OFFERS,
  NEVER_DRAWN_BOOST,
  REPEAT_PENALTY,
  REPEAT_RECOVERY,
  FREQUENCY_PENALTY,
  SAVE_KEY,
} from "./config.js";
import { xpFor, levelInfo, titleFor, totalXpOf, countDone, odysseyReqs, isUnlocked } from "./xp.js";
import { readJSON, writeLS } from "./storage.js";
import { wait } from "./format.js";

/** @typedef {import("./types.js").QuestKind} QuestKind */
/** @typedef {import("./types.js").Rarity} Rarity */
/** @typedef {import("./types.js").QuestStatus} QuestStatus */
/** @typedef {import("./types.js").Quest} Quest */
/** @typedef {import("./types.js").HistoryEntry} HistoryEntry */
/** @typedef {import("./types.js").StoredHistoryEntry} StoredHistoryEntry */
/** @typedef {import("./types.js").Offer} Offer */
/** @typedef {import("./types.js").Celebration} Celebration */

// Log-Einträge bekommen sinnvolle Standardwerte
/**
 * @param {StoredHistoryEntry} h
 * @returns {HistoryEntry}
 */
const normEntry = (h) => {
  const kind = /** @type {QuestKind} */ (KINDS[h.kind] ? h.kind : "main");
  const rarity = /** @type {Rarity} */ (RARITIES[h.rarity] ? h.rarity : "common");
  const entry = { ...h, kind, rarity, stats: normalizeStats(h.stats), xp: h.xp ?? xpFor(kind, rarity) };
  if (h.quickCompleted || (h.questId == null && Object.hasOwn(h, "note"))) {
    entry.quickCompleted = true;
    entry.description = [h.description, h.note].filter((value, index, values) => value && values.indexOf(value) === index).join("\n\n");
    delete entry.note;
  }
  return entry;
};

/** @param {Quest} q */
const offerFrom = (q) => ({
  qid: q.id,
  text: q.text,
  description: q.description ?? "",
  kind: q.kind,
  rarity: q.rarity,
  xp: xpFor(q.kind, q.rarity),
  stats: normalizeStats(q.stats),
});

class Game {
  /* ---------- Gespeicherter Zustand ---------- */

  /** @type {Quest[]} */
  quests = $state([]);
  /** @type {HistoryEntry[]} neueste zuerst */
  history = $state([]);
  seq = $state({ side: 0, main: 0, odyssey: 0 });
  /** @type {{kind: QuestKind, items: Offer[]} | null} */
  offers = $state(null);
  claimedRewards = $state([]);

  /* ---------- Nicht gespeichert ---------- */

  spinning = $state(false);
  /** Text, der beim Drehen durchläuft */
  display = $state("");
  /** @type {Celebration | null} */
  celebration = $state(null);
  /** @type {ReturnType<typeof setTimeout> | undefined} */
  #celebTimer;

  /* ---------- Abgeleitete Werte ---------- */

  total = $derived(totalXpOf(this.history));
  lvl = $derived(levelInfo(this.total));
  title = $derived(titleFor(this.lvl.level));
  characterStats = $derived(calculateStats(this.history));
  heroStats = $derived(calculateRpgStats(this.lvl.level, this.characterStats));
  logGroups = $derived(groupQuestHistory(this.history));
  done = $derived({
    side: countDone(this.history, "side"),
    main: countDone(this.history, "main"),
    odyssey: countDone(this.history, "odyssey"),
  });
  reqs = $derived(odysseyReqs(this.history, this.lvl.level));
  odysseyUnlocked = $derived(this.reqs.every((r) => r.have >= r.need));
  /** @type {Record<QuestKind, HistoryEntry | null>} */
  activeByKind = $derived(
    /** @type {Record<QuestKind, HistoryEntry | null>} */ (
      Object.fromEntries(
        KIND_KEYS.map((k) => [k, this.history.find((h) => h.kind === k && h.status === "active") ?? null])
      )
    )
  );
  activeList = $derived(ACTIVE_ORDER.map((k) => this.activeByKind[k]).filter((x) => x !== null));
  /** Wie viele weitere Optionen beim aktuellen Wurf noch gezogen werden könnten */
  moreAvailable = $derived(
    this.offers
      ? this.quests.filter(
          (q) =>
            q.kind === this.offers?.kind &&
            q.id !== this.activeByKind[this.offers.kind]?.questId &&
            !this.offers.items.some((i) => i.qid === q.id)
        ).length
      : 0
  );

  constructor() {
    const saved = readJSON(SAVE_KEY) ?? {};
    this.quests = saved.quests ?? [];
    this.history = (/** @type {StoredHistoryEntry[]} */ (saved.history ?? [])).map(normEntry);
    this.seq = { side: 0, main: 0, odyssey: 0, ...(saved.seq ?? {}) };
    this.offers = saved.offers ?? null;
    this.claimedRewards = saved.claimedRewards ?? [];

    // Speichert automatisch bei jeder Änderung
    $effect.root(() => {
      $effect(() => {
        const { quests, history, seq, offers, claimedRewards } = this;
        writeLS(SAVE_KEY, JSON.stringify({ quests, history, seq, offers, claimedRewards }));
      });
    });
  }

  /* ---------- Hilfen ---------- */

  /** @param {QuestKind} kind */
  isLocked(kind) {
    return kind === "odyssey" && !this.odysseyUnlocked;
  }

  /** @param {Celebration} c */
  celebrate(c) {
    this.celebration = c;
    clearTimeout(this.#celebTimer);
    this.#celebTimer = setTimeout(() => (this.celebration = null), 9000);
  }

  dismissCelebration() {
    this.celebration = null;
  }

  /* ---------- Quest-Liste ---------- */

  /** @param {Omit<Quest, "id" | "draws">} quest */
  addQuest(quest) {
    this.quests.push({
      id: Date.now() + Math.floor(Math.random() * 1000),
      ...quest,
      stats: normalizeStats(quest.stats),
      draws: 0,
    });
    return this.quests[this.quests.length - 1];
  }

  /** @param {number} id */
  removeQuest(id) {
    this.quests = this.quests.filter((q) => q.id !== id);
  }

  /* ---------- Rollen mit Gewichtung ---------- */

  // Wählt eine Quest zufällig, aber nach Gewicht:
  // - Seltenheit bestimmt, wie oft eine Stufe vorkommt
  // - gerade erst Gezogenes ist unwahrscheinlicher, erholt sich aber mit jedem Wurf
  // - Quests, die schon öfter dran waren als andere der gleichen Seltenheit, werden seltener
  // - Quests, die noch nie dran waren, bekommen einen Bonus
  /**
   * @param {QuestKind} kind
   * @param {number[]} excludeIds
   */
  pickQuest(kind, excludeIds) {
    const activeQuestId = this.activeByKind[kind]?.questId;
    const all = this.quests.filter((q) => q.kind === kind);
    const pool = all.filter((q) => q.id !== activeQuestId && !excludeIds.includes(q.id));
    if (pool.length === 0) return null;

    /** @type {Partial<Record<Rarity, number>>} */
    const perTier = {};
    for (const q of pool) perTier[q.rarity] = (perTier[q.rarity] ?? 0) + 1;

    // Ausgleich nur innerhalb einer Seltenheitsstufe, sonst würde er die Seltenheit aufheben
    /** @type {Partial<Record<Rarity, number>>} */
    const minDraws = {};
    for (const q of all) {
      minDraws[q.rarity] = Math.min(minDraws[q.rarity] ?? Infinity, q.draws ?? 0);
    }
    const seqNow = this.seq[kind] ?? 0;

    const weights = pool.map((q) => {
      const draws = q.draws ?? 0;
      let w = RARITIES[q.rarity].weight / (perTier[q.rarity] ?? 1);
      if (draws === 0) {
        w *= NEVER_DRAWN_BOOST;
      } else {
        const ago = seqNow - (q.lastDraw ?? 0) + 1; // 1 = zuletzt gezogen
        w *= 1 - REPEAT_PENALTY * Math.pow(REPEAT_RECOVERY, ago - 1);
      }
      w /= 1 + FREQUENCY_PENALTY * (draws - (minDraws[q.rarity] ?? 0));
      return Math.max(w, 0.0001);
    });

    let r = Math.random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) return pool[i];
    }
    return pool[pool.length - 1];
  }

  /**
   * Die "Slot-Maschine": zeigt zufällige Quest-Namen, immer langsamer
   * @param {QuestKind} kind
   * @param {boolean} quick
   */
  async runSpin(kind, quick) {
    this.spinning = true;

    const names = this.quests.filter((q) => q.kind === kind);
    let pause = 60;
    const limit = quick ? 260 : 450;
    let last = null;
    while (pause < limit) {
      let candidate = names[Math.floor(Math.random() * names.length)];
      while (names.length > 1 && candidate === last) {
        candidate = names[Math.floor(Math.random() * names.length)];
      }
      last = candidate;
      this.display = candidate.text;
      await wait(pause);
      pause *= 1.15;
    }

    this.display = "...";
    await wait(quick ? 350 : 900);
  }

  /**
   * @param {QuestKind} kind
   * @param {Quest} q
   */
  reveal(kind, q) {
    q.draws = (q.draws ?? 0) + 1;
    this.seq[kind] = (this.seq[kind] ?? 0) + 1;
    q.lastDraw = this.seq[kind];

    const item = { ...offerFrom(q), kind };
    if (this.offers) this.offers.items.push(item);
    else this.offers = { kind, items: [item] };
    this.spinning = false;
  }

  /** @param {QuestKind} kind */
  async roll(kind) {
    if (this.spinning || this.offers || this.isLocked(kind)) return;
    const target = this.pickQuest(kind, []);
    if (!target) return;
    this.celebration = null;
    await this.runSpin(kind, false);
    this.reveal(kind, target);
  }

  async drawAnother() {
    if (this.spinning || !this.offers || this.offers.items.length >= MAX_OFFERS) return;
    const kind = this.offers.kind;
    const target = this.pickQuest(kind, this.offers.items.map((i) => i.qid));
    if (!target) return;
    await this.runSpin(kind, true);
    this.reveal(kind, target);
  }

  dismissOffers() {
    if (this.spinning) return;
    this.offers = null;
  }

  /** @param {Offer} item */
  accept(item) {
    if (this.spinning) return;
    // Eine laufende Quest der gleichen Art wird dadurch ersetzt
    const prev = this.activeByKind[item.kind];
    if (prev) {
      prev.status = "abandoned";
      prev.endedAt = new Date().toISOString();
    }
    const source = this.quests.find((q) => q.id === item.qid);
    this.history.unshift({
      id: Date.now(),
      questId: item.qid,
      kind: item.kind,
      rarity: item.rarity,
      xp: item.xp,
      stats: normalizeStats(source?.stats ?? item.stats),
      text: item.text,
      description: item.description ?? source?.description ?? "",
      acceptedAt: new Date().toISOString(),
      endedAt: null,
      status: "active",
    });
    this.offers = null;
  }

  /** @param {Quest} quest */
  canAcceptFromList(quest) {
    return !this.spinning && !this.isLocked(quest.kind) && this.activeByKind[quest.kind]?.questId !== quest.id;
  }

  /** @param {Quest} quest */
  acceptFromList(quest) {
    if (!this.canAcceptFromList(quest)) return;
    this.accept(offerFrom(quest));
  }

  /* ---------- Aktive Quests ---------- */

  /**
   * @param {HistoryEntry} entry
   * @param {QuestStatus} status
   */
  finish(entry, status) {
    if (entry.status !== "active") return;

    const levelBefore = levelInfo(totalXpOf(this.history)).level;
    const unlockedBefore = isUnlocked(this.history, levelBefore);

    entry.status = status;
    entry.endedAt = new Date().toISOString();

    if (status === "abandoned") {
      this.celebrate({
        variant: "soft",
        title: "That's okay.",
        lines: ["Roll a new one whenever you're ready."],
      });
      return;
    }

    const lines = ["Quest completed."];
    const levelAfter = levelInfo(totalXpOf(this.history)).level;
    if (levelAfter > levelBefore) {
      lines.push(`Level up! You are now level ${levelAfter}, ${titleFor(levelAfter)}.`);
    }
    if (!unlockedBefore && isUnlocked(this.history, levelAfter)) {
      lines.push(`${KINDS.odyssey.label} quests unlocked. A new kind of quest is waiting.`);
    }

    // Einmalige Quests verschwinden nach dem Abschluss aus der Liste
    const q = this.quests.find((x) => x.id === entry.questId);
    if (q?.once) {
      this.quests = this.quests.filter((x) => x.id !== q.id);
      entry.oneTimeRemoved = true;
      lines.push("One-time quest removed from your list.");
    }

    this.celebrate({ variant: "win", title: `+${entry.xp} XP`, lines });
  }

  /**
   * Trägt eine schon erledigte Aufgabe direkt als abgeschlossene Side Quest ein
   * @param {{text: string, note: string, rarity: Rarity, stats: string[]}} rating
   */
  completeQuick(rating) {
    const now = new Date().toISOString();
    this.history.unshift({
      id: Date.now() + Math.random(),
      text: rating.text,
      description: rating.note,
      quickCompleted: true,
      stats: rating.stats,
      kind: "side",
      rarity: rating.rarity,
      xp: xpFor("side", rating.rarity),
      acceptedAt: now,
      endedAt: null,
      status: "active",
    });
    this.finish(this.history[0], "completed");
  }

  /* ---------- Editor-Modus für den Quest Log ---------- */

  /**
   * Läuft schon eine andere Quest dieser Art? (Es darf pro Art nur eine aktiv sein.)
   * @param {HistoryEntry} h
   * @param {QuestKind} kind
   */
  otherActive(h, kind) {
    return this.history.some((x) => x.id !== h.id && x.kind === kind && x.status === "active");
  }

  /**
   * @param {HistoryEntry} h
   * @param {QuestStatus} status
   */
  setStatus(h, status) {
    if (status === "active" && this.otherActive(h, h.kind)) return;
    h.status = status;
    if (status === "active") {
      h.endedAt = null;
    } else if (!h.endedAt) {
      h.endedAt = new Date().toISOString();
    }
  }

  /**
   * @param {HistoryEntry} h
   * @param {QuestKind} kind
   */
  setLogKind(h, kind) {
    if (!KINDS[kind] || (h.status === "active" && this.otherActive(h, kind))) return;
    h.kind = kind;
    h.xp = xpFor(h.kind, h.rarity);
  }

  /**
   * @param {HistoryEntry} h
   * @param {Rarity} rarity
   */
  setLogRarity(h, rarity) {
    if (!RARITIES[rarity]) return;
    h.rarity = rarity;
    h.xp = xpFor(h.kind, h.rarity);
  }

  /** @param {number} id */
  deleteEntry(id) {
    this.history = this.history.filter((x) => x.id !== id);
  }
}

export const game = new Game();
