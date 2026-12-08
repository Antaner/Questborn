/* ============================================================
   KI-Anbindung: API-Key, Einstellungen und die Anfrage an Claude.
   Key und Schalter liegen nur in diesem Browser, getrennt von deinen Quests.
   ============================================================ */

import { API_URL, AI_MODEL, AI_EFFORT, KEY_STORE, CTX_STORE, INTEREST_STORE, IDEA_MEMORY_STORE } from "./config.js";
import { readLS, writeLS, removeLS } from "./storage.js";
import { readIdeaMemory, rememberIdeas } from "./idea-memory.js";
import { game } from "./game.svelte.js";

class AiSettings {
  apiKey = $state(readLS(KEY_STORE));
  /** Recent quest log mitschicken? */
  shareContext = $state(readLS(CTX_STORE) === "1");
  /** "Your interests, goals & comfort zone" */
  interests = $state(readLS(INTEREST_STORE));
  /** Zuletzt vorgeschlagene Ideen, damit sie sich nicht wiederholen */
  recentIdeas = $state(
    (() => {
      try {
        return readIdeaMemory(JSON.parse(readLS(IDEA_MEMORY_STORE) || "[]"));
      } catch {
        return [];
      }
    })()
  );

  constructor() {
    $effect.root(() => {
      $effect(() => {
        writeLS(CTX_STORE, this.shareContext ? "1" : "0");
        writeLS(INTEREST_STORE, this.interests);
      });
    });
  }

  /**
   * Speichert den Key. Gibt eine Fehlermeldung zurück, wenn er nicht passt.
   * @param {string} input
   */
  saveKey(input) {
    const k = input.trim();
    if (!k.startsWith("sk-ant-")) {
      return "That doesn't look like an Anthropic API key. It should start with sk-ant-.";
    }
    this.apiKey = k;
    writeLS(KEY_STORE, k); // klappt das nicht, gilt der Key nur bis zum Neuladen
    return "";
  }

  removeKey() {
    this.apiKey = "";
    removeLS(KEY_STORE);
  }

  /** @param {string[]} titles */
  rememberIdeas(titles) {
    this.recentIdeas = rememberIdeas(this.recentIdeas, titles);
    writeLS(IDEA_MEMORY_STORE, JSON.stringify(this.recentIdeas)); // sonst nur für diese Sitzung
  }

  // Optionaler Kontext aus deinem Log
  contextText() {
    if (!this.shareContext) return "";
    const recent = game.history.slice(0, 15);
    const doneTexts = recent.filter((h) => h.status === "completed").map((h) => h.text);
    const dropped = recent.filter((h) => h.status === "abandoned").map((h) => h.text);
    const parts = [];
    if (doneTexts.length) parts.push(`Recently completed: ${doneTexts.join("; ")}`);
    if (dropped.length) {
      parts.push(`Recently abandoned (maybe too big or not appealing): ${dropped.join("; ")}`);
    }
    return parts.join("\n");
  }
}

export const ai = new AiSettings();

// Schickt eine Anfrage an Claude und gibt den Antworttext zurück
/**
 * @param {string} system
 * @param {string} userText
 * @param {object} [schema] JSON-Schema: erzwingt eine Antwort in genau dieser Form
 */
export async function askClaude(system, userText, schema) {
  let res;
  try {
    res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": ai.apiKey,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: AI_MODEL,
        max_tokens: 2000,
        system,
        thinking: { type: "disabled" },
        output_config: schema
          ? { effort: AI_EFFORT, format: { type: "json_schema", schema } }
          : { effort: AI_EFFORT },
        messages: [{ role: "user", content: userText }],
      }),
    });
  } catch {
    throw new Error("Could not reach the API. Check your internet connection.");
  }

  if (!res.ok) {
    let detail = "";
    try {
      detail = (await res.json())?.error?.message ?? "";
    } catch {
      // keine Details verfügbar
    }
    if (res.status === 401) {
      throw new Error("Your API key was rejected. Check it under Key & privacy.");
    }
    if (res.status === 429) {
      throw new Error("Too many requests right now. Try again in a moment.");
    }
    throw new Error(detail ? `The API said: ${detail}` : `Request failed (${res.status}).`);
  }

  const data = await res.json();
  if (data.stop_reason === "refusal") {
    throw new Error("Claude declined this request. Try rewording it.");
  }
  if (data.stop_reason === "max_tokens") {
    throw new Error("Claude's answer was cut off. Try a shorter request.");
  }
  const text = (/** @type {{type: string, text?: string}[]} */ (data.content ?? []))
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
  if (!text.trim()) throw new Error("Claude sent back an empty answer. Try again.");
  return text;
}

/** @param {string} text */
export function parseJson(text) {
  const a = text.indexOf("{");
  const b = text.lastIndexOf("}");
  try {
    if (a === -1 || b === -1) throw new Error();
    return JSON.parse(text.slice(a, b + 1));
  } catch {
    throw new Error("Could not read Claude's answer. Try again.");
  }
}

/**
 * Fragt Claude und liest die Antwort direkt als JSON
 * @param {string} system
 * @param {string} userText
 * @param {object} [schema]
 */
export async function askClaudeJson(system, userText, schema) {
  return parseJson(await askClaude(system, userText, schema));
}
