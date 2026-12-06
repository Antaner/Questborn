<!-- Rückmeldung nach dem Abschließen oder Abbrechen einer Quest -->
<script>
  import { game } from "../lib/game.svelte.js";
</script>

{#if game.celebration}
  <div class="celebrate {game.celebration.variant}" role="status">
    <button class="icon close" aria-label="Dismiss" onclick={() => game.dismissCelebration()}>✕</button>
    <p class="cel-title">{game.celebration.title}</p>
    {#each game.celebration.lines as line}
      <p class="cel-line">{line}</p>
    {/each}
  </div>
{/if}

<style>
  .celebrate {
    position: relative;
    margin-top: 1rem;
    padding: 0.9rem 2.4rem 0.9rem 1.1rem;
    text-align: left;
    background: rgba(60, 179, 113, 0.14);
    border: 1px solid rgba(60, 179, 113, 0.6);
    border-radius: 14px;
    box-shadow: 0 0 18px rgba(60, 179, 113, 0.3);
    animation: pop 0.5s ease-out;
  }
  .celebrate.soft {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(255, 255, 255, 0.25);
    box-shadow: none;
  }
  .cel-title {
    margin: 0;
    font-size: 1.3rem;
    font-weight: 800;
  }
  .cel-line {
    margin: 0.25rem 0 0;
    font-size: 0.9rem;
    opacity: 0.85;
  }
  .close {
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
  }
  .close:hover {
    color: #ff5c6c;
    background: rgba(255, 92, 108, 0.15);
  }
</style>
