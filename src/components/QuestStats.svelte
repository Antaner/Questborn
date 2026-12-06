<!-- Zeigt die Real-Life-Stats einer Quest und welche Hero-Attribute sie bringt -->
<script>
  import { STATS, RPG_STAT_KEYS, normalizeStats, calculateRpgStats } from "../lib/stats.js";
  import { STAT_ICONS, RPG_STATS } from "../lib/config.js";

  /** @type {{stats?: string[], completed?: boolean}} */
  let { stats, completed = false } = $props();

  const selected = $derived(normalizeStats(stats));
  const gains = $derived(calculateRpgStats(1, Object.fromEntries(selected.map((key) => [key, 1]))));
  const heroTitle = $derived(
    completed
      ? "Hero attribute gained from these real-life stats (excluding level gains)"
      : "Potential hero attribute gain on completion (excluding level gains)"
  );
</script>

{#if selected.length}
  <div class="quest-stat-group" aria-label="Real-life stats">
    <span class="quest-stat-label">Real life</span>
    {#each selected as key}<span class="chip" title="Real-life stat"><span class="quest-stat-icon" aria-hidden="true">{STAT_ICONS[key]}</span><span>{STATS[key].label}</span></span>{/each}
  </div>
  <div class="quest-stat-group hero-group" aria-label="Hero attributes">
    <span class="quest-stat-label">Hero</span>
    {#each RPG_STAT_KEYS as key}
      {#if gains[key] > 1}<span class="chip hero-chip" title={heroTitle}><span class="quest-stat-icon" aria-hidden="true">{RPG_STATS[key].icon}</span><span>+{gains[key] - 1} {RPG_STATS[key].label}</span></span>{/if}
    {/each}
  </div>
{/if}

<style>
  .quest-stat-group { display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem; }
  .quest-stat-group .chip { gap: 0.3rem; line-height: 1; padding: 0.3rem 0.55rem; }
  .quest-stat-icon { display: inline-flex; align-items: center; justify-content: center; line-height: 1; }
  .quest-stat-label { color: #d3b9ff; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
  .hero-group .quest-stat-label { color: #ffd86b; }
</style>
