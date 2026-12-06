<!-- Aufklappbare Auswahl der Real-Life-Stats für eine Quest -->
<script>
  import { STAT_KEYS, STATS } from "../lib/stats.js";
  import { STAT_ICONS } from "../lib/config.js";

  /** @type {{selected: string[], inline?: boolean}} */
  let { selected = $bindable(), inline = false } = $props();

  /** @param {string} key */
  function toggle(key) {
    selected = selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key];
  }
</script>

<details class="stat-picker" class:edit-stats={inline}>
  <summary>Quest stats ({selected.length} selected)</summary>
  <div class="filters" aria-label="Quest stats">
    {#each STAT_KEYS as key}
      <button type="button" class="chipbtn" class:sel={selected.includes(key)} aria-pressed={selected.includes(key)} title={STATS[key].description} onclick={() => toggle(key)}>{STAT_ICONS[key]} {STATS[key].label}</button>
    {/each}
  </div>
  <p class="small-hint left">Hero attributes are derived from these real-life stats.</p>
</details>

<style>
  .stat-picker { margin: 0.8rem 0; }
  .stat-picker summary { cursor: pointer; font-size: 0.85rem; color: #e0c4ff; }
  .stat-picker .filters { margin-top: 0.5rem; }
  /* Variante im Bearbeiten-Modus der Quest-Liste */
  .edit-stats { display: flex; flex: 1 1 100%; flex-wrap: wrap; gap: 0.6rem; }
</style>
