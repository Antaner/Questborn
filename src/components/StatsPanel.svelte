<!-- "Your character": Real-Life-Stats und Hero-Attribute -->
<script>
  import { STATS, RPG_STAT_KEYS, normalizeStats } from "../lib/stats.js";
  import { STAT_ICONS, RPG_STATS } from "../lib/config.js";
  import { game } from "../lib/game.svelte.js";
  import { ai, askClaudeJson } from "../lib/ai.svelte.js";
  import { CLASSIFY_STATS_PROMPT } from "../lib/prompts.js";

  let loading = $state(false);
  let message = $state("");

  // Lässt Claude allen alten Quests und Log-Einträgen ohne Stats welche zuweisen
  async function classifyStats() {
    if (!ai.apiKey || loading) return;
    const targets = [
      ...game.quests.map((q) => ({ source: "quest", id: q.id, text: q.text, note: undefined, stats: q.stats })),
      ...game.history.map((h) => ({ source: "history", id: h.id, text: h.text, note: h.quickCompleted ? h.description : h.note, stats: h.stats })),
    ].filter((x) => !normalizeStats(x.stats).length);
    if (!targets.length) {
      message = "All existing quests already have stats.";
      return;
    }
    loading = true;
    message = "";
    let updated = 0;
    try {
      for (let start = 0; start < targets.length; start += 20) {
        const batch = targets.slice(start, start + 20);
        const data = await askClaudeJson(CLASSIFY_STATS_PROMPT, JSON.stringify(batch.map((x, index) => ({ index, text: x.text, note: x.note }))));
        if (!Array.isArray(data.items)) throw new Error("Invalid stat classification response.");
        for (const result of data.items) {
          if (!Number.isInteger(result.index) || result.index < 0 || result.index >= batch.length) continue;
          const target = batch[result.index];
          /** @type {{id: number, text: string, stats?: string[]}[]} */
          const list = target.source === "quest" ? game.quests : game.history;
          const current = list.find((x) => x.id === target.id);
          const stats = normalizeStats(result.stats);
          if (current && current.text === target.text && !normalizeStats(current.stats).length && stats.length) {
            current.stats = stats;
            updated++;
          }
        }
      }
      message = `Assigned stats to ${updated} of ${targets.length} entries. Retry to classify any remaining entries.`;
    } catch (e) {
      message = `${updated} entries updated. ${e.message}`;
    }
    loading = false;
  }
</script>

<section class="block stats-panel">
  <h3 class="sec-title">Your Character</h3>
  <p class="blurb">Completed quests build real-life stats. Each selected stat gains one point.</p>
  <h4 class="stat-heading">🌱 Real Life Stats</h4>
  <div class="stat-grid">
    {#each ["fitness", "focus", "social", "learning"] as key}
      <div class="stat-card" title={STATS[key].description}>
        <span class="stat-icon" aria-hidden="true">{STAT_ICONS[key]}</span>
        <span>{STATS[key].label}</span><strong>{game.characterStats[key]}</strong>
      </div>
    {/each}
  </div>
  <h4 class="stat-heading hero-heading">⚜️ Hero Attributes</h4>
  <p class="blurb">Your level and real-life progress shape your hero. Equipment bonuses can be added later.</p>
  <div class="stat-grid hero-grid">
    {#each RPG_STAT_KEYS as key}
      <div class="stat-card" title={RPG_STATS[key].source}>
        <span class="stat-icon" aria-hidden="true">{RPG_STATS[key].icon}</span>
        <span>{RPG_STATS[key].label}<small>{RPG_STATS[key].source}</small></span><strong>{game.heroStats[key]}</strong>
      </div>
    {/each}
  </div>
  <button class="btn small" onclick={classifyStats} disabled={!ai.apiKey || loading}>{loading ? "Assigning stats..." : "✨ Assign stats to existing quests & log"}</button>
  <p class="small-hint left">Old stats are carried over automatically. This sends unclassified quest and log titles and notes to Anthropic; existing stats are not overwritten.</p>
  {#if message}<p class="small-hint left" role="status">{message}</p>{/if}
</section>

<style>
  .stat-heading { margin: 1.2rem 0 0.65rem; padding: 0.65rem 0.8rem; border: 1px solid rgba(167, 139, 250, 0.55); border-left: 3px solid #c4a4ff; border-radius: 8px; background: linear-gradient(90deg, rgba(167, 139, 250, 0.25), rgba(167, 139, 250, 0.03)); box-shadow: 0 0 16px rgba(167, 139, 250, 0.12); font-size: 0.95rem; font-weight: 800; color: #f0e2ff; letter-spacing: 0.05em; text-transform: uppercase; }
  .hero-heading { border-color: rgba(255, 216, 107, 0.55); border-left-color: #ffd86b; background: linear-gradient(90deg, rgba(255, 216, 107, 0.2), rgba(255, 216, 107, 0.03)); box-shadow: 0 0 16px rgba(255, 216, 107, 0.1); color: #ffe9ab; }
  .stat-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
  .stat-card { display: flex; align-items: center; gap: 0.45rem; min-width: 0; padding: 0.65rem; border: 1px solid rgba(167, 139, 250, 0.3); border-radius: 10px; background: linear-gradient(135deg, rgba(167, 139, 250, 0.14), rgba(255, 255, 255, 0.03)); font-size: 0.82rem; }
  .hero-grid .stat-card { border-color: rgba(255, 216, 107, 0.3); background: linear-gradient(135deg, rgba(255, 216, 107, 0.11), rgba(255, 255, 255, 0.03)); }
  .stat-icon { font-size: 1.2rem; }
  .stat-card > span:not(.stat-icon) { font-weight: 800; }
  .stat-card strong { margin-left: auto; color: #ffd86b; font-size: 1.1rem; }
  .stat-card small { display: block; opacity: 0.6; font-size: 0.65rem; font-weight: 400; }
  .stats-panel > button { margin-top: 0.8rem; }
</style>
