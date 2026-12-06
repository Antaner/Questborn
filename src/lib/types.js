// Gemeinsame Typen (nur für den Editor / die Typprüfung, kein echter Code)

/** @typedef {"side" | "main" | "odyssey"} QuestKind */
/** @typedef {"common" | "rare" | "epic" | "legendary" | "mythic"} Rarity */
/** @typedef {"active" | "completed" | "abandoned"} QuestStatus */
/** @typedef {{id: number, text: string, description?: string, kind: QuestKind, rarity: Rarity, once?: boolean, stats?: string[], draws?: number, lastDraw?: number}} Quest */
/** @typedef {{id: number, questId?: number | null, text: string, description?: string, note?: string, kind: QuestKind, rarity: Rarity, xp: number, stats?: string[], acceptedAt?: string, endedAt?: string | null, status: QuestStatus, quickCompleted?: boolean, oneTimeRemoved?: boolean}} HistoryEntry */
/** @typedef {Omit<HistoryEntry, "kind" | "rarity" | "xp"> & {kind?: string, rarity?: string, xp?: number}} StoredHistoryEntry */
/** @typedef {{qid: number, text: string, description: string, kind: QuestKind, rarity: Rarity, xp: number, stats: string[]}} Offer */
/** @typedef {Quest & {added: boolean}} Idea */
/** @typedef {{variant: string, title: string, lines: string[]}} Celebration */

export {};
