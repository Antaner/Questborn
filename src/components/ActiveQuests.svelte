<!-- Laufende Quests mit "Complete" und "Abandon" -->
<script>
  import { game } from "../lib/game.svelte.js";
  import { fmt, dayNum } from "../lib/format.js";
  import QuestCard from "./QuestCard.svelte";
</script>

<section class="block">
  <h3 class="sec-title">Active quests</h3>

  {#if game.activeList.length === 0}
    <p class="hint">Nothing in progress. Roll a quest below.</p>
  {/if}

  {#each game.activeList as a (a.id)}
    <QuestCard quest={a}>
      <p class="date">
        Accepted {fmt(a.acceptedAt)}{#if a.kind !== "side"}, day {dayNum(a.acceptedAt)}{/if}
      </p>
      <div class="actions">
        <button class="btn success" onclick={() => game.finish(a, "completed")}>✓ Complete</button>
        <button class="btn danger" onclick={() => game.finish(a, "abandoned")}>Abandon</button>
      </div>
    </QuestCard>
  {/each}
</section>
