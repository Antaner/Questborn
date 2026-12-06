<!-- "✨ Quest ideas": Vorschläge von Claude, plus API-Key- und Datenschutz-Einstellungen -->
<script>
  import { KINDS, RARITIES, KIND_KEYS, RARITY_KEYS } from "../lib/config.js";
  import { normalizeStats } from "../lib/stats.js";
  import { xpFor } from "../lib/xp.js";
  import { ideaKey, ideaContext } from "../lib/idea-memory.js";
  import { game } from "../lib/game.svelte.js";
  import { ai, askClaudeJson } from "../lib/ai.svelte.js";
  import { IDEAS_PROMPT, KIND_GUIDE } from "../lib/prompts.js";

  /** @typedef {import("../lib/types.js").Idea} Idea */
  /** @typedef {import("../lib/types.js").Rarity} Rarity */

  let open = $state(false);
  let showSettings = $state(false);
  let keyInput = $state("");
  let keyError = $state("");
  /** @type {import("../lib/types.js").QuestKind} */
  let ideaKind = $state("side");
  let quickNote = $state("");
  /** @type {Idea[]} */
  let ideas = $state([]);
  let loading = $state(false);
  let error = $state("");

  function saveKey() {
    const problem = ai.saveKey(keyInput);
    if (problem) {
      keyError = problem;
      return;
    }
    keyInput = "";
    keyError = "";
    showSettings = false;
  }

  function removeKey() {
    ai.removeKey();
    keyInput = "";
    keyError = "";
    ideas = [];
    error = "";
    showSettings = false;
  }

  async function getIdeas() {
    if (loading || !ai.apiKey) return;
    const kind = ideaKind;
    loading = true;
    error = "";
    ideas = [];
    try {
      let user = `Give me 5 varied ideas for ${KIND_GUIDE[kind]}.`;
      if (ai.interests.trim()) user += `\nAbout me and what I want: ${ai.interests.trim()}`;
      if (quickNote.trim()) user += `\nFor this request: ${quickNote.trim()}`;
      user += `\nI'm level ${game.lvl.level}.\n${ideaContext(game.quests, ai.recentIdeas)}\n${ai.contextText()}`;

      const data = await askClaudeJson(IDEAS_PROMPT, user);
      // Schon vorhandene oder kürzlich vorgeschlagene Quests aussortieren
      const existing = new Set([...game.quests.map((q) => q.text), ...ai.recentIdeas].map(ideaKey));
      ideas = (/** @type {{text?: string, description?: string, why?: string, rarity?: Rarity, once?: boolean, stats?: string[]}[]} */ (Array.isArray(data.quests) ? data.quests : []))
        .map((x, i) => /** @type {Idea} */ ({
          id: Date.now() + i,
          text: String(x.text ?? "").trim().slice(0, 140),
          description: String(x.description ?? x.why ?? "").trim().slice(0, 500),
          kind,
          rarity: x.rarity && RARITIES[x.rarity] ? x.rarity : "common",
          once: x.once === true,
          stats: normalizeStats(x.stats),
          added: false,
        }))
        .filter((x) => {
          const key = ideaKey(x.text);
          if (!key || !x.stats?.length || existing.has(key)) return false;
          existing.add(key);
          return true;
        })
        .slice(0, 6);
      if (ideas.length) {
        ai.rememberIdeas(ideas.map((idea) => idea.text));
      }
      if (ideas.length === 0) {
        error = "No new ideas this time. Try again or change your note.";
      }
    } catch (e) {
      error = e.message;
    }
    loading = false;
  }

  /** @param {Idea} idea */
  function addIdea(idea) {
    if (idea.added) return;
    game.addQuest({
      text: idea.text,
      description: idea.description,
      kind: idea.kind,
      rarity: idea.rarity,
      once: idea.once,
      stats: idea.stats,
    });
    idea.added = true;
  }
</script>

<button class="btn toggle" onclick={() => (open = !open)}>
  {open ? "Hide ideas ▲" : "✨ Quest ideas ▼"}
</button>

{#if open}
  <section class="ideas">
    <label class="preference-label" for="idea-preferences">Your interests, goals & comfort zone</label>
    <textarea id="idea-preferences" bind:value={ai.interests} placeholder="Tell the AI what you enjoy, your goals, and how far outside your comfort zone to go..."></textarea>
    <p class="small-hint left">Saved in this browser and included with every idea request. Update it whenever you like.</p>
    <p class="small-hint left">Your quest list and recent AI suggestions are sent with idea requests to avoid repeats. Suggestions are remembered in this browser.</p>
    {#if !ai.apiKey || showSettings}
      <div class="settings">
        <p class="blurb">
          Questborn can ask Claude for quest ideas and rate your own. For that it needs your personal API key from platform.claude.com (under API keys). A request costs only a fraction of a cent.
        </p>
        <div class="add">
          <input
            type="password"
            autocomplete="off"
            bind:value={keyInput}
            placeholder="sk-ant-..."
            onkeydown={(e) => e.key === "Enter" && saveKey()}
          />
          <button class="btn" onclick={saveKey}>Save key</button>
        </div>
        {#if keyError}
          <p class="error">{keyError}</p>
        {/if}
        <label class="check">
          <input type="checkbox" bind:checked={ai.shareContext} />
          Also share my recent quest log so ideas fit me
        </label>
        <p class="small-hint left">
          The key is stored only in this browser, never in the code. Idea requests send your interests and quest list to Anthropic to avoid duplicates; your recent log is only shared if switched on. Ratings send the task and any circumstances you enter.
        </p>
        {#if ai.apiKey}
          <div class="row-actions">
            <button class="btn small ghost" onclick={() => (showSettings = false)}>Back</button>
            <button class="btn small danger" onclick={removeKey}>Remove key</button>
          </div>
        {/if}
      </div>
    {:else}
      <div class="add-opts">
        <label>
          <span class="lbl">Type</span>
          <select bind:value={ideaKind}>
            {#each KIND_KEYS as k}
              <option value={k}>{KINDS[k].icon} {KINDS[k].label}</option>
            {/each}
          </select>
        </label>
      </div>

      <div class="add idea-form">
        <input aria-label="Quick idea for this request" bind:value={quickNote} placeholder="Optional quick idea, e.g. something with music" />
        <button class="btn primary" onclick={getIdeas} disabled={loading}>
          {loading ? "Thinking..." : "✨ Get ideas"}
        </button>
      </div>

      {#if error}
        <p class="error">{error}</p>
      {/if}

      {#each ideas as idea (idea.id)}
        <div class="idea" class:added={idea.added} style="--rc: {RARITIES[idea.rarity].color}">
          <p class="idea-text">{idea.text}</p>
          {#if idea.description}
            <p class="idea-why">{idea.description}</p>
          {/if}
          <div class="idea-row">
            <select bind:value={idea.rarity} disabled={idea.added} aria-label="Rarity">
              {#each RARITY_KEYS as r}
                <option value={r}>{RARITIES[r].label}</option>
              {/each}
            </select>
            <span class="chip xp">{xpFor(idea.kind, idea.rarity)} XP</span>
            <label class="check">
              <input type="checkbox" bind:checked={idea.once} disabled={idea.added} />
              One-time
            </label>
            <button class="btn small success" onclick={() => addIdea(idea)} disabled={idea.added}>
              {idea.added ? "✓ Added" : "Add"}
            </button>
          </div>
        </div>
      {/each}

      <button class="btn small ghost" onclick={() => (showSettings = true)}>
        ⚙ Key & privacy
      </button>
    {/if}
  </section>
{/if}

<style>
  .ideas {
    margin-top: 0.9rem;
  }
  .preference-label { display: block; margin: 0.8rem 0 0.4rem; font-size: 0.85rem; font-weight: 600; }
  .settings .check {
    margin-top: 0.7rem;
  }
  .idea-form {
    margin-top: 0.7rem;
  }
  .idea {
    margin-bottom: 0.6rem;
    padding: 0.7rem 0.9rem;
    text-align: left;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-left: 3px solid var(--rc);
    border-radius: 10px;
  }
  .idea.added {
    opacity: 0.5;
  }
  .idea-text {
    margin: 0;
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .idea-why {
    margin: 0.2rem 0 0;
    font-size: 0.82rem;
    opacity: 0.6;
  }
  .idea-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.6rem;
  }
  .idea-row select {
    flex: none;
    padding: 0.25rem 0.5rem;
    font-size: 0.8rem;
    color: var(--rc);
  }
  .idea-row .btn {
    margin-left: auto;
  }
</style>
