const LIMIT = 50;

/** @param {string} text */
export function ideaKey(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

/** @param {unknown} value */
export function readIdeaMemory(value) {
  return Array.isArray(value) ? value.filter((text) => typeof text === "string" && text.trim()).slice(-LIMIT) : [];
}

/** @param {string[]} previous @param {string[]} titles */
export function rememberIdeas(previous, titles) {
  const result = [];
  const seen = new Set();
  for (const title of [...previous, ...titles].reverse()) {
    const key = ideaKey(title);
    if (key && !seen.has(key)) {
      seen.add(key);
      result.push(title);
    }
  }
  return result.slice(0, LIMIT).reverse();
}

/** @param {{text: string, description?: string}[]} quests @param {string[]} recentIdeas */
export function ideaContext(quests, recentIdeas) {
  const parts = [];
  if (quests.length) parts.push(`Existing quests (avoid the same activity or goal, not just identical wording): ${JSON.stringify(quests.map(({text, description}) => ({text, description})))}`);
  if (recentIdeas.length) parts.push(`Recently suggested ideas (avoid repeating these or close variations): ${JSON.stringify(recentIdeas)}`);
  return parts.join("\n");
}