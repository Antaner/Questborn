<!-- "＋ Add a quest": neue Quest anlegen, optional von der KI bewerten lassen -->
<script>
  import { KINDS, RARITIES, KIND_KEYS, RARITY_KEYS } from "../lib/config.js";
  import { normalizeStats } from "../lib/stats.js";
  import { xpFor } from "../lib/xp.js";
  import { game } from "../lib/game.svelte.js";
  import { ai, askClaudeJson } from "../lib/ai.svelte.js";
  import { RATE_PROMPT } from "../lib/prompts.js";
  import StatPicker from "./StatPicker.svelte";

  let open = $state(false);
  let text = $state("");
  let description = $state("");
  /** @type {import("../lib/types.js").QuestKind} */
  let kind = $state("side");
  /** @type {import("../lib/types.js").Rarity} */
  let rarity = $state("common");
  let once = $state(false);
  /** @type {string[]} */
  let stats = $state([]);
  let rateLoading = $state(false);
  let rateNote = $state("");

  // Wird der API-Key entfernt, verschwindet auch die alte KI-Notiz
  $effect(() => {
    if (!ai.apiKey) rateNote = "";
  });

  function add() {
    if (text.trim() === "") return;
    game.addQuest({ text: text.trim(), description: description.trim(), kind, rarity, once, stats });
    text = "";
    description = "";
    once = false;
    stats = [];
  }

  // Lässt Claude Art, Seltenheit und "one-time" für den getippten Text vorschlagen
  async function rateIt() {
    if (rateLoading || !ai.apiKey || text.trim() === "") return;
    rateLoading = true;
    rateNote = "";
    try {
      const data = await askClaudeJson(RATE_PROMPT, `Quest: ${text.trim()}\nExplanation: ${description.trim()}`);
      if (KINDS[data.kind]) kind = data.kind;
      if (RARITIES[data.rarity]) rarity = data.rarity;
      if (typeof data.once === "boolean") once = data.once;
      stats = normalizeStats(data.stats);
      rateNote = String(data.why ?? "").trim().slice(0, 160) || "Rated.";
    } catch (e) {
      rateNote = e.message;
    }
    rateLoading = false;
  }
</script>

<button class="btn toggle" onclick={() => (open = !open)} disabled={game.spinning} aria-expanded={open}>
  {open ? "Hide new quest ▲" : "＋ Add a quest ▼"}
</button>

{#if open}
  <section class="list">
    <div class="add">
      <input bind:value={text} aria-label="Quest title" placeholder="Quest title..." />
      <button class="btn" onclick={add}>Add</button>
    </div>
    <textarea bind:value={description} aria-label="Quest explanation" placeholder="Explain what this quest involves..."></textarea>

    <div class="add-opts">
      <label>
        <span class="lbl">Type</span>
        <select bind:value={kind}>
          {#each KIND_KEYS as k}
            <option value={k}>{KINDS[k].icon} {KINDS[k].label}</option>
          {/each}
        </select>
      </label>
      <label>
        <span class="lbl">Rarity</span>
        <select bind:value={rarity}>
          {#each RARITY_KEYS as r}
            <option value={r}>{RARITIES[r].label}</option>
          {/each}
        </select>
      </label>
      <label class="check" title="Removed from the list once completed">
        <input type="checkbox" bind:checked={once} />
        One-time
      </label>
      <span class="reward">Reward: {xpFor(kind, rarity)} XP</span>
      <button
        class="btn small"
        onclick={rateIt}
        disabled={!ai.apiKey || rateLoading || text.trim() === ""}
        title={ai.apiKey ? "Let Claude suggest type, rarity and one-time" : "Add your API key under Quest ideas first"}
      >
        {rateLoading ? "Rating..." : "✨ Rate it"}
      </button>
    </div>
    <p class="small-hint left">
      Rarity is how hard it feels. Harder quests are rarer to roll and give more XP.
    </p>
    <StatPicker bind:selected={stats} />
    {#if rateNote}
      <p class="small-hint left">✨ {rateNote}</p>
    {/if}
  </section>
{/if}

<style>
  .reward {
    padding-bottom: 0.45rem;
    font-size: 0.85rem;
    color: gold;
  }
</style>
