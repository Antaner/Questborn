<!-- Gewürfelte Optionen zum Annehmen, plus die "Slot-Maschine" beim Drehen -->
<script>
  import { KINDS, MAX_OFFERS } from "../lib/config.js";
  import { game } from "../lib/game.svelte.js";
  import QuestCard from "./QuestCard.svelte";
</script>

{#if game.offers || game.spinning}
  <section class="block">
    {#if game.offers}
      <h3 class="sec-title">Your options: {KINDS[game.offers.kind].label}</h3>
    {/if}

    {#each game.offers?.items ?? [] as item (item.qid)}
      <QuestCard quest={item}>
        <div class="actions">
          <button class="btn success" onclick={() => game.accept(item)} disabled={game.spinning}>Accept quest</button>
        </div>
      </QuestCard>
    {/each}

    {#if game.spinning}
      <div class="slot">
        <h2>{game.display}</h2>
      </div>
    {/if}

    {#if game.offers && !game.spinning}
      <div class="offer-actions">
        {#if game.offers.items.length < MAX_OFFERS}
          <button class="btn" onclick={() => game.drawAnother()} disabled={game.moreAvailable === 0}>
            🎲 Show another option ({MAX_OFFERS - game.offers.items.length} left)
          </button>
        {/if}
        <button class="btn ghost" onclick={() => game.dismissOffers()}>Not now</button>
      </div>
      {#if game.activeByKind[game.offers.kind]}
        <p class="small-hint">
          Accepting replaces your current {KINDS[game.offers.kind].label}, which will be marked abandoned.
        </p>
      {/if}
    {/if}
  </section>
{/if}

<style>
  .offer-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.4rem;
  }

  /* Während des Drehens */
  .slot {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 7rem;
    margin-bottom: 0.8rem;
    padding: 1rem;
    text-align: center;
    border: 2px dashed rgba(255, 255, 255, 0.35);
    border-radius: 14px;
    animation: wiggle 0.15s infinite;
  }
  .slot h2 {
    overflow-wrap: anywhere;
  }
  @keyframes wiggle {
    0%   { transform: translateX(-2px) rotate(-0.5deg); }
    50%  { transform: translateX(2px) rotate(0.5deg); }
    100% { transform: translateX(-2px) rotate(-0.5deg); }
  }
</style>
