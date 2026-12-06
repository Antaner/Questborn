<!-- "Already did it?": schon erledigte Aufgaben von der KI bewerten lassen und eintragen -->
<script>
  import { normalizeStats } from "../lib/stats.js";
  import { RARITIES, DAILY_TASKS } from "../lib/config.js";
  import { xpFor } from "../lib/xp.js";
  import { game } from "../lib/game.svelte.js";
  import { ai, askClaudeJson } from "../lib/ai.svelte.js";
  import { QUICK_RATE_PROMPT } from "../lib/prompts.js";

  let text = $state("");
  let note = $state("");
  let loading = $state(false);
  let error = $state("");
  /** @type {{text: string, note: string, rarity: import("../lib/types.js").Rarity, stats: string[], why: string} | null} */
  let rating = $state(null);

  // Die Bewertung gilt nur, solange Text und Notiz unverändert sind
  const ratingFits = $derived(rating !== null && rating.text === text.trim() && rating.note === note.trim());

  async function rate() {
    if (!ai.apiKey || loading || !text.trim()) return;
    const task = text.trim();
    const circumstances = note.trim();
    loading = true;
    rating = null;
    error = "";
    try {
      const data = await askClaudeJson(QUICK_RATE_PROMPT, `Completed task: ${task}\nCircumstances: ${circumstances || "None provided"}`);
      if (!RARITIES[data.rarity]) throw new Error("The rating was invalid. Please try again.");
      const stats = normalizeStats(data.stats);
      if (!stats.length) throw new Error("The rating did not include valid stats. Please try again.");
      rating = { text: task, note: circumstances, rarity: data.rarity, stats, why: String(data.why ?? "").slice(0, 160) };
    } catch (e) {
      error = e.message;
    }
    loading = false;
  }

  function complete() {
    if (!rating || loading) return;
    const r = rating;
    rating = null;
    game.completeQuick(r);
    text = "";
    note = "";
  }
</script>

<section class="block">
  <h3 class="sec-title">Already did it?</h3>
  <p class="blurb">Choose an everyday task or enter a one-off accomplishment. Claude considers your circumstances before awarding XP.</p>
  <div class="filters">
    {#each DAILY_TASKS as task}
      <button class="chipbtn" onclick={() => { text = task; rating = null; }}>{task}</button>
    {/each}
  </div>
  <div class="add">
    <input aria-label="Completed task" bind:value={text} oninput={() => (rating = null)} placeholder="What did you accomplish today?" />
  </div>
  <textarea aria-label="Circumstances" bind:value={note} oninput={() => (rating = null)} placeholder="Optional: What made this difficult today?"></textarea>
  <div class="row-actions">
    <button class="btn" onclick={rate} disabled={!ai.apiKey || loading || !text.trim()}>{loading ? "Rating..." : "✨ Ask AI to rate"}</button>
    {#if !ai.apiKey}<span class="small-hint">Add an API key in Quest ideas first.</span>{/if}
  </div>
  {#if error}<p class="error">{error}</p>{/if}
  {#if rating && ratingFits}
    <p>{RARITIES[rating.rarity].label} · +{xpFor("side", rating.rarity)} XP — {rating.why}</p>
    <button class="btn success" onclick={complete}>✓ Complete and collect</button>
  {/if}
</section>
