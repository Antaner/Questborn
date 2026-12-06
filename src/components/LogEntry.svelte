<!-- Ein Eintrag im Quest Log (Ansicht) -->
<script>
  import { STATUS_LABEL } from "../lib/config.js";
  import { logDate } from "../lib/format.js";
  import { game } from "../lib/game.svelte.js";
  import QuestHeading from "./QuestHeading.svelte";
  import QuestStats from "./QuestStats.svelte";

  /** @type {{entry: import("../lib/types.js").HistoryEntry, onEdit: () => void}} */
  let { entry: h, onEdit } = $props();

  const completed = $derived(h.status === "completed");
</script>

<div class="tl-card" class:mythic={h.rarity === "mythic"}>
  <QuestHeading
    kind={h.kind}
    rarity={h.rarity}
    xp={h.xp}
    dim={!completed}
    xpLabel={`${h.xp} XP${completed ? " earned" : " not earned"}`}
  />
  <p class="tl-title">{h.text}</p>
  {#if h.description}<p class="tl-meta">{h.description}</p>{/if}
  {#if h.note}<p class="tl-meta">{h.note}</p>{/if}
  <div class="chips small">
    <QuestStats stats={h.stats} {completed} />
  </div>
  <div class="log-footer">
    <div class="log-dates">
      <span>{h.status === "active" ? `In progress · Accepted ${logDate(h.acceptedAt)}` : `${STATUS_LABEL[h.status]} on ${logDate(h.endedAt)}`}</span>
      <details>
        <summary title="Show or hide timestamps" aria-label="Show or hide timestamps"><span class="date-toggle" aria-hidden="true"></span></summary>
        <div class="date-details">
          <div>Accepted: {logDate(h.acceptedAt, true)}</div>
          {#if h.status !== "active"}<div>{STATUS_LABEL[h.status]}: {logDate(h.endedAt, true)}</div>{/if}
        </div>
      </details>
    </div>
    <div class="log-actions">
      <button class="icon edit-icon" disabled={game.spinning} onclick={onEdit} title="Edit" aria-label={`Edit ${h.text}`}>✎</button>
    </div>
  </div>
</div>

<style>
  .log-footer { display: flex; align-items: flex-end; flex-wrap: wrap; gap: 0.25rem 0.6rem; }
  .log-dates { flex: 1 1 12rem; min-width: 0; margin-top: 0.4rem; color: rgba(255, 255, 255, 0.55); font-size: 0.8rem; line-height: 1.4; }
  .log-dates details { display: inline; }
  .log-dates summary { display: inline-block; margin-left: 0.4rem; cursor: pointer; list-style: none; font-weight: 400; }
  .log-dates summary::-webkit-details-marker { display: none; }
  .log-dates summary:focus-visible { outline: 2px solid #a78bfa; outline-offset: 2px; }
  .date-toggle::before { content: "+"; font-size: 1rem; }
  .log-dates details[open] .date-toggle::before { content: "−"; }
  .date-details { margin-top: 0.35rem; line-height: 1.5; }
  .log-actions { display: flex; justify-content: flex-end; margin-left: auto; }
</style>
