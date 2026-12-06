<!-- "My quest list": alle Quests filtern, bearbeiten, annehmen und löschen -->
<script>
  import { KINDS, RARITIES, KIND_KEYS, RARITY_KEYS } from "../lib/config.js";
  import { normalizeStats } from "../lib/stats.js";
  import { xpFor } from "../lib/xp.js";
  import { focusEl } from "../lib/format.js";
  import { game } from "../lib/game.svelte.js";
  import QuestHeading from "./QuestHeading.svelte";
  import QuestStats from "./QuestStats.svelte";
  import StatPicker from "./StatPicker.svelte";

  /** @typedef {import("../lib/types.js").Quest} Quest */

  let open = $state(false);
  /** @type {"all" | import("../lib/types.js").QuestKind} */
  let filter = $state("all");

  // Bearbeiten
  /** @type {number | null} */
  let editingId = $state(null);
  let editText = $state("");
  let editDescription = $state("");
  /** @type {import("../lib/types.js").QuestKind} */
  let editKind = $state("side");
  /** @type {import("../lib/types.js").Rarity} */
  let editRarity = $state("common");
  /** @type {string[]} */
  let editStats = $state([]);

  // Beim Würfeln klappt die Liste zu und das Bearbeiten wird abgebrochen
  $effect(() => {
    if (game.spinning) {
      open = false;
      editingId = null;
    }
  });

  // Suche, Seltenheits-Filter und aufgeklappter Eintrag
  let search = $state("");
  /** @type {"all" | import("../lib/types.js").Rarity} */
  let rarityFilter = $state("all");
  /** @type {number | null} */
  let expandedId = $state(null);

  // Nur einen Teil anzeigen, damit die Liste übersichtlich bleibt
  const PAGE = 20;
  let limit = $state(PAGE);

  // IDs sind Zeitstempel: höhere ID = neuere Quest → neueste zuerst
  const visible = $derived.by(() => {
    const needle = search.trim().toLowerCase();
    return game.quests
      .filter((q) => filter === "all" || q.kind === filter)
      .filter((q) => rarityFilter === "all" || q.rarity === rarityFilter)
      .filter((q) => !needle || q.text.toLowerCase().includes(needle) || (q.description ?? "").toLowerCase().includes(needle))
      .sort((a, b) => b.id - a.id);
  });
  const shown = $derived(visible.slice(0, limit));

  // Bei geänderten Filtern wieder oben anfangen
  $effect(() => {
    filter;
    rarityFilter;
    search;
    limit = PAGE;
  });

  /** @param {number} id */
  const toggleExpand = (id) => (expandedId = expandedId === id ? null : id);

  /** @param {"all" | import("../lib/types.js").QuestKind} f */
  const countFor = (f) => (f === "all" ? game.quests.length : game.quests.filter((q) => q.kind === f).length);

  /** @param {Quest} q */
  function startEdit(q) {
    editingId = q.id;
    editText = q.text;
    editDescription = q.description ?? "";
    editKind = q.kind;
    editRarity = q.rarity;
    editStats = normalizeStats(q.stats);
  }

  /** @param {Quest} q */
  function saveEdit(q) {
    if (editText.trim() !== "") q.text = editText.trim();
    q.description = editDescription.trim();
    q.kind = editKind;
    q.rarity = editRarity;
    q.stats = normalizeStats(editStats);
    editingId = null;
  }

  function cancelEdit() {
    editingId = null;
  }

  /** @param {Quest} q */
  function acceptLabel(q, long = false) {
    if (game.isLocked(q.kind)) return "Odyssey locked";
    if (game.activeByKind[q.kind]?.questId === q.id) return "Already active";
    if (game.activeByKind[q.kind]) return `${long ? "Accept quest" : "Accept"} (replaces current ${KINDS[q.kind].label})`;
    return "Accept quest";
  }
</script>

{#snippet actions(/** @type {Quest} */ q)}
  <div class="icons">
    <button
      class="icon accept-icon"
      onclick={() => game.acceptFromList(q)}
      disabled={!game.canAcceptFromList(q)}
      title={acceptLabel(q)}
      aria-label={acceptLabel(q, true)}>✓</button
    >
    <button
      class="icon once-icon"
      class:on={q.once}
      title={q.once ? "One-time: removed after completion (click to make recurring)" : "Mark as one-time"}
      aria-label="Toggle one-time quest"
      onclick={() => (q.once = !q.once)}>1×</button
    >
    <button class="icon edit-icon" title="Edit" aria-label="Edit quest" onclick={() => startEdit(q)}>✎</button>
    <button class="icon remove-icon" title="Delete" aria-label="Delete quest" onclick={() => game.removeQuest(q.id)}>✕</button>
  </div>
{/snippet}

<button class="btn toggle" onclick={() => (open = !open)} disabled={game.spinning} aria-expanded={open}>
  {open ? "Hide list ▲" : `My quest list (${game.quests.length}) ▼`}
</button>

{#if open}
  <section class="list">
    <div class="filters">
      {#each /** @type {const} */ (["all", ...KIND_KEYS]) as f}
        <button class="chipbtn" class:sel={filter === f} onclick={() => (filter = f)}>
          {f === "all" ? "All" : `${KINDS[f].icon} ${KINDS[f].short}`}
          ({countFor(f)})
        </button>
      {/each}
    </div>

    <div class="search-row">
      <input type="search" bind:value={search} placeholder="Search quests..." aria-label="Search quests" />
      <select bind:value={rarityFilter} aria-label="Filter by rarity">
        <option value="all">All rarities</option>
        {#each RARITY_KEYS as r}
          <option value={r}>{RARITIES[r].label}</option>
        {/each}
      </select>
    </div>

    {#if visible.length === 0}
      <p class="hint">{game.quests.length === 0 ? "Nothing here yet." : "No quests match."}</p>
    {/if}

    <ul>
      {#each shown as q (q.id)}
        <li class:mythic={q.rarity === "mythic"} class:open={expandedId === q.id && editingId !== q.id} style="--rc: {RARITIES[q.rarity].color}">
          {#if editingId === q.id}
            <div class="edit">
              <input
                use:focusEl
                bind:value={editText}
                onkeydown={(e) => {
                  if (e.key === "Enter") saveEdit(q);
                  if (e.key === "Escape") cancelEdit();
                }}
              />
              <textarea bind:value={editDescription} aria-label="Quest explanation" placeholder="Explain what this quest involves..."></textarea>
              <div class="fields">
                <label>
                  <span class="lbl">Quest type</span>
                  <select bind:value={editKind}>
                    {#each KIND_KEYS as k}
                      <option value={k}>{KINDS[k].icon} {KINDS[k].label}</option>
                    {/each}
                  </select>
                </label>
                <label>
                  <span class="lbl">Rarity</span>
                  <select bind:value={editRarity}>
                    {#each RARITY_KEYS as r}
                      <option value={r}>{RARITIES[r].label}</option>
                    {/each}
                  </select>
                </label>
              </div>
              <StatPicker bind:selected={editStats} inline />
              <button class="btn small" onclick={() => saveEdit(q)}>Save</button>
              <button class="btn small" onclick={cancelEdit}>Cancel</button>
            </div>
          {:else if expandedId === q.id}
            <!-- Aufgeklappt: ursprüngliche Kartenansicht; Klick auf Kopf/Titel klappt wieder zu -->
            <div
              class="open-head"
              role="button"
              tabindex="0"
              aria-expanded="true"
              title="Collapse"
              onclick={() => toggleExpand(q.id)}
              onkeydown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggleExpand(q.id);
                }
              }}
            >
              <QuestHeading kind={q.kind} rarity={q.rarity} xp={xpFor(q.kind, q.rarity)} xpLabel={`${xpFor(q.kind, q.rarity)} XP`} />
              <span class="text full">{q.text}</span>
            </div>
            {#if q.description}<p class="quest-description">{q.description}</p>{/if}
            <div class="quest-footer">
              <div class="chips small">
                <QuestStats stats={q.stats} />
              </div>
              {@render actions(q)}
            </div>
          {:else}
            <!-- Zugeklappt: kompakte Zeile -->
            <div class="row">
              <button class="row-main" onclick={() => toggleExpand(q.id)} aria-expanded="false" title={q.text}>
                <span class="row-kind" title={KINDS[q.kind].label}>{KINDS[q.kind].icon}</span>
                <span class="text">{q.text}</span>
                <span class="row-xp">{xpFor(q.kind, q.rarity)} ✦</span>
              </button>
              {@render actions(q)}
            </div>
          {/if}
        </li>
      {/each}
    </ul>

    {#if visible.length > shown.length}
      <button class="btn small more" onclick={() => (limit += PAGE)}>
        Show more ({visible.length - shown.length} left)
      </button>
    {/if}
  </section>
{/if}

<style>
  .list ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .list li {
    position: relative;
    margin-bottom: 0.3rem;
    padding: 0.35rem 0.5rem 0.35rem 0.7rem;
    text-align: left;
    background: linear-gradient(135deg, color-mix(in srgb, var(--rc) 18%, #171622), #171622);
    border: 1px solid color-mix(in srgb, var(--rc) 50%, transparent);
    border-left: 3px solid var(--rc);
    border-radius: 10px;
  }
  .list li:has(.edit) {
    padding-right: 0.7rem;
  }
  /* Kompakte Zeile: Typ-Symbol, Titel, XP und Buttons */
  .search-row { display: flex; gap: 0.5rem; margin-bottom: 0.7rem; }
  .search-row select { flex: 0 0 auto; }
  .row { display: flex; align-items: center; gap: 0.4rem; }
  .row-main {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.2rem 0;
    font: inherit;
    color: inherit;
    text-align: left;
    background: none;
    border: none;
    cursor: pointer;
  }
  .row-kind { flex: none; }
  .text {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .row-xp {
    flex: none;
    color: #ffe28a;
    font-size: 0.7rem;
    font-weight: 900;
    letter-spacing: 0.05em;
  }
  /* Aufgeklappte Karte (ursprüngliches Layout) */
  .list li.open { padding: 0.7rem 0.9rem; margin: 0.5rem 0; }
  .open-head { cursor: pointer; }
  .text.full { display: block; white-space: normal; overflow: visible; overflow-wrap: anywhere; }
  .quest-footer { display: flex; align-items: flex-end; flex-wrap: wrap; gap: 0.25rem 0.6rem; margin-top: 0.75rem; }
  .quest-footer .chips.small { margin: 0; flex: 1 1 12rem; flex-direction: column; align-items: flex-start; gap: 0.45rem; }
  .quest-footer .icons { margin-left: auto; }
  .more { display: block; margin: 0.5rem auto 0; }
  .quest-description { margin: 0.35rem 0; font-size: 0.85rem; opacity: 0.75; white-space: pre-wrap; overflow-wrap: anywhere; }

  /* Bearbeiten */
  .edit {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .edit input:not([type="checkbox"]) { flex: 1 1 100%; }
  .edit > textarea, .edit > .fields { flex: 1 1 100%; min-width: 0; }
  .edit > .fields { margin-top: 0; }

  .icons {
    flex: none;
    display: flex;
    gap: 0.15rem;
  }
  .remove-icon:hover {
    color: #ff5c6c;
    background: rgba(255, 92, 108, 0.15);
  }
  .once-icon {
    font-size: 0.72rem;
    font-weight: 700;
  }
  .once-icon:hover,
  .once-icon.on {
    color: gold;
    background: rgba(255, 215, 0, 0.15);
  }
  .accept-icon:hover {
    color: limegreen;
    background: rgb(26 255 0 / 0.15);
  }
</style>
