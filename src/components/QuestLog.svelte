<!-- Quest Log: alle Einträge, gruppiert in Ordner (Today, This week, ...) -->
<script>
  import { STAT_KEYS, STATS } from "../lib/stats.js";
  import { STAT_ICONS, RARITIES } from "../lib/config.js";
  import { game } from "../lib/game.svelte.js";
  import LogEntry from "./LogEntry.svelte";
  import LogEntryEditor from "./LogEntryEditor.svelte";

  /** Welcher Eintrag gerade bearbeitet wird */
  /** @type {number | null} */
  let editingId = $state(null);

  /** @param {number} id */
  function toggleEdit(id) {
    editingId = editingId === id ? null : id;
  }
</script>

<section class="timeline">
  <div class="tl-head">
    <h3>Quest log</h3>
  </div>

  {#if game.history.length === 0}
    <p class="hint">Your journey starts with the first accepted quest.</p>
  {:else}
    <p class="log-hint">Completed quests add to each folder's stats. Week and month exclude newer folders.</p>
    {#each game.logGroups as group (group.label)}
      <details class="log-folder" open={group.label === "Today" || group.entries.some((entry) => entry.id === editingId)}>
        <summary><span>✦ {group.label}</span><span class="folder-count">{group.entries.length} quests</span></summary>
        <div class="folder-stats" aria-label={`${group.label} completed quest stat gains`}>
          {#each STAT_KEYS as key}
            <span title={STATS[key].label}>{STAT_ICONS[key]} +{group.stats[key]} <span>{STATS[key].label}</span></span>
          {/each}
        </div>
        {#if group.entries.length === 0}
          <p class="small-hint left">No quests in this folder yet.</p>
        {:else}
          <ul class="tl">
            {#each group.entries as h (h.id)}
              <li class={h.status} style="--rc: {RARITIES[h.rarity].color}">
                <span class="dot"></span>
                {#if editingId === h.id}
                  <LogEntryEditor entry={h} onDone={() => (editingId = null)} />
                {:else}
                  <LogEntry entry={h} onEdit={() => toggleEdit(h.id)} />
                {/if}
              </li>
            {/each}
          </ul>
        {/if}
      </details>
    {/each}
  {/if}
</section>

<style>
  .tl-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 1rem;
  }
  .timeline h3 {
    margin: 0;
    font-size: 1.1rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    opacity: 0.8;
  }
  .log-hint { color: #b7aecb; font-size: 0.78rem; line-height: 1.4; }

  /* Ordner */
  .log-folder { margin-top: 0.65rem; padding: 0.75rem; border: 1px solid rgba(167, 139, 250, 0.28); border-radius: 12px; background: linear-gradient(135deg, rgba(167, 139, 250, 0.1), rgba(76, 201, 240, 0.03)); }
  .log-folder > summary { display: flex; justify-content: space-between; gap: 0.5rem; cursor: pointer; color: #e0c4ff; font-weight: 700; }
  .folder-count { color: #b5a9ca; font-size: 0.75rem; font-weight: 400; }
  .folder-stats { display: flex; flex-wrap: wrap; gap: 0.35rem; margin: 0.7rem 0; }
  .folder-stats > span { padding: 0.25rem 0.45rem; border: 1px solid rgba(76, 201, 240, 0.2); border-radius: 8px; color: #d7edff; font-size: 0.72rem; }

  /* Zeitleiste mit farbigen Punkten */
  .tl {
    position: relative;
    list-style: none;
    margin: 0;
    padding: 0 0 0 1.75rem;
  }
  .tl::before {
    content: "";
    position: absolute;
    top: 0.5rem;
    bottom: 0.5rem;
    left: calc(0.45rem - 1px);
    width: 2px;
    background: rgba(255, 255, 255, 0.15);
  }
  .tl li {
    position: relative;
    margin-bottom: 0.9rem;
  }
  .dot {
    position: absolute;
    top: 0.9rem;
    left: -1.75rem;
    width: 0.9rem;
    height: 0.9rem;
    border-radius: 50%;
    background: gold;
    box-shadow: 0 0 10px gold;
  }
  .tl li.completed .dot {
    background: mediumseagreen;
    box-shadow: 0 0 10px mediumseagreen;
  }
  .tl li.abandoned .dot {
    background: #ff5c6c;
    box-shadow: 0 0 10px #ff5c6c;
  }
</style>
