<!-- "Roll a quest": Art auswählen und würfeln -->
<script>
  import { KINDS, KIND_KEYS } from "../lib/config.js";
  import { game } from "../lib/game.svelte.js";

  /** @type {import("../lib/types.js").QuestKind} */
  let rollKind = $state("side");

  const locked = $derived(game.isLocked(rollKind));
  const kindQuests = $derived(game.quests.filter((q) => q.kind === rollKind));
  const available = $derived(kindQuests.filter((q) => q.id !== game.activeByKind[rollKind]?.questId));
</script>

<section class="block">
  <h3 class="sec-title">Roll a quest</h3>

  <div class="tabs" role="tablist">
    {#each KIND_KEYS as k}
      <button
        class="tab"
        class:sel={rollKind === k}
        class:locked={game.isLocked(k)}
        role="tab"
        aria-selected={rollKind === k}
        onclick={() => (rollKind = k)}
      >
        {game.isLocked(k) ? "🔒" : KINDS[k].icon}
        {KINDS[k].short}
      </button>
    {/each}
  </div>

  {#if locked}
    <div class="lock">
      <p class="lock-title">{KINDS.odyssey.label} is locked</p>
      <p class="blurb">
        {KINDS.odyssey.blurb} Finish some smaller quests first to unlock it.
      </p>
      <ul>
        {#each game.reqs as r}
          <li class:ok={r.have >= r.need}>
            <span>{r.have >= r.need ? "✓" : "○"} {r.label}</span>
            <span class="count">{Math.min(r.have, r.need)} / {r.need}</span>
          </li>
        {/each}
      </ul>
    </div>
  {:else}
    <p class="blurb">{KINDS[rollKind].blurb}</p>

    <button
      class="btn primary roll"
      onclick={() => game.roll(rollKind)}
      disabled={available.length === 0 || game.spinning || !!game.offers}
    >
      {game.spinning
        ? "Fate is deciding..."
        : game.offers
          ? "Choose an option below"
          : `🎲 Roll a ${KINDS[rollKind].label}`}
    </button>

    {#if !game.offers && !game.spinning}
      {#if kindQuests.length === 0}
        <p class="small-hint">
          No {KINDS[rollKind].label} on your list yet. Add one under "My quest list".
        </p>
      {:else if available.length === 0}
        <p class="small-hint">Nothing else to offer right now.</p>
      {/if}
    {/if}
  {/if}
</section>

<style>
  .roll {
    display: block;
    width: 100%;
    padding: 0.85rem 1.5rem;
    font-size: 1.2rem;
    font-weight: 600;
    border-color: rgba(255, 216, 107, 0.6);
  }

  /* Tabs für die Quest-Art */
  .tabs {
    display: flex;
    gap: 0.4rem;
    margin-bottom: 0.8rem;
  }
  .tab {
    flex: 1;
    cursor: pointer;
    padding: 0.55rem 0.3rem;
    font: inherit;
    font-size: 0.9rem;
    color: #f1f1f7;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 12px;
    transition: all 0.2s ease;
  }
  .tab:hover {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.6);
  }
  .tab.sel {
    background: linear-gradient(135deg, rgba(168, 85, 247, 0.5), rgba(236, 72, 153, 0.5));
    border-color: rgba(255, 255, 255, 0.6);
  }
  .tab.locked:not(.sel) {
    opacity: 0.65;
  }

  /* Gesperrte Odyssey */
  .lock {
    padding: 1rem 1.1rem;
    text-align: left;
    background: rgba(255, 255, 255, 0.04);
    border: 1px dashed rgba(255, 255, 255, 0.3);
    border-radius: 14px;
  }
  .lock-title {
    margin: 0 0 0.3rem;
    font-weight: 700;
  }
  .lock .blurb {
    margin-bottom: 0.6rem;
  }
  .lock ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .lock li {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.3rem 0;
    font-size: 0.9rem;
    opacity: 0.75;
  }
  .lock li.ok {
    color: mediumseagreen;
    opacity: 1;
  }
  .count {
    font-variant-numeric: tabular-nums;
  }
</style>
