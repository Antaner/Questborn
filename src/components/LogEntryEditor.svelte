<!-- Ein Eintrag im Quest Log (Bearbeiten-Modus) -->
<script>
  import { KINDS, RARITIES, KIND_KEYS, RARITY_KEYS } from "../lib/config.js";
  import { toDateInput, fromDateInput } from "../lib/format.js";
  import { game } from "../lib/game.svelte.js";

  /** @type {{entry: import("../lib/types.js").HistoryEntry, onDone: () => void}} */
  let { entry: h, onDone } = $props();

  let confirmDelete = $state(false);

  // Beim Würfeln wird die Lösch-Nachfrage zurückgesetzt
  $effect(() => {
    if (game.spinning) confirmDelete = false;
  });

  function remove() {
    game.deleteEntry(h.id);
    onDone();
  }
</script>

<div class="tl-card editing">
  <input
    bind:value={h.text}
    onblur={() => {
      if (h.text.trim() === "") h.text = "Untitled quest";
    }}
  />
  <textarea aria-label="Quest explanation" bind:value={h.description} placeholder="Quest explanation..."></textarea>
  {#if !h.quickCompleted}<textarea aria-label="Completion note" bind:value={h.note} placeholder="Completion note..."></textarea>{/if}

  <div class="fields">
    <label>
      <span class="lbl">Quest type</span>
      <select aria-label="Quest type" value={h.kind} onchange={(e) => game.setLogKind(h, /** @type {any} */ (e.currentTarget.value))}>
        {#each KIND_KEYS as k}
          <option value={k} disabled={h.status === "active" && game.otherActive(h, k)}>{KINDS[k].icon} {KINDS[k].label}</option>
        {/each}
      </select>
    </label>
    <label>
      <span class="lbl">Status</span>
      <select value={h.status} onchange={(e) => game.setStatus(h, /** @type {any} */ (e.currentTarget.value))}>
        <option value="active" disabled={game.otherActive(h, h.kind)}>In progress</option>
        <option value="completed">Completed</option>
        <option value="abandoned">Abandoned</option>
      </select>
    </label>

    <label>
      <span class="lbl">Accepted</span>
      <input
        type="date"
        value={toDateInput(h.acceptedAt)}
        onchange={(e) => {
          if (e.currentTarget.value) h.acceptedAt = fromDateInput(e.currentTarget.value);
        }}
      />
    </label>

    {#if h.status !== "active"}
      <label>
        <span class="lbl">
          {h.status === "completed" ? "Completed" : "Abandoned"}
        </span>
        <input
          type="date"
          value={toDateInput(h.endedAt)}
          onchange={(e) => {
            if (e.currentTarget.value) h.endedAt = fromDateInput(e.currentTarget.value);
          }}
        />
      </label>
    {/if}

    <label>
      <span class="lbl">Rarity</span>
      <select aria-label="Rarity" value={h.rarity} onchange={(e) => game.setLogRarity(h, /** @type {any} */ (e.currentTarget.value))}>
        {#each RARITY_KEYS as r}
          <option value={r}>{RARITIES[r].label}</option>
        {/each}
      </select>
    </label>
  </div>

  <div class="row-actions">
    <button class="btn small" onclick={onDone}>✓ Done</button>
    {#if confirmDelete}
      <span class="confirm-text">
        Delete this entry for good? Its XP goes with it.
      </span>
      <button class="btn small danger" onclick={remove}>Yes, delete</button>
      <button class="btn small" onclick={() => (confirmDelete = false)}>Keep</button>
    {:else}
      <button class="btn small danger" onclick={() => (confirmDelete = true)}>🗑 Delete entry</button>
    {/if}
  </div>
</div>

<style>
  .tl-card.editing {
    border-color: rgba(167, 139, 250, 0.5);
  }
  .tl-card.editing > input {
    display: block;
    width: 100%;
    box-sizing: border-box;
  }
  .tl-card.editing > textarea { display: block; width: 100%; box-sizing: border-box; margin-top: 0.6rem; }
  .confirm-text {
    font-size: 0.85rem;
    color: #ff8d99;
  }
</style>
