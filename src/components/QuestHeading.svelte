<!-- Kopfzeile einer Quest: Art, Seltenheit und XP -->
<script>
  import { KINDS, RARITIES } from "../lib/config.js";

  /**
   * @type {{
   *   kind: import("../lib/types.js").QuestKind,
   *   rarity: import("../lib/types.js").Rarity,
   *   xp: number,
   *   xpLabel?: string,
   *   dim?: boolean,
   * }}
   */
  let { kind, rarity, xp, xpLabel = `${xp} XP on completion`, dim = false } = $props();
</script>

<div class="quest-heading">
  <span class="quest-kind" title={KINDS[kind].label}>{KINDS[kind].icon} {KINDS[kind].short}</span>
  <span class="rarity-label">{RARITIES[rarity].label}</span>
  <span class="quest-xp" class:dim aria-label={xpLabel}>{xp}<span aria-hidden="true">✦ XP</span></span>
</div>

<style>
  .quest-heading { display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem 0.7rem; margin-bottom: 0.6rem; }
  .quest-kind { color: #e4e0ef; font-size: 0.72rem; font-weight: 700; }
  .rarity-label, .quest-xp { font-family: "Trebuchet MS", system-ui, sans-serif; font-size: 0.7rem; font-weight: 900; letter-spacing: 0.1em; text-transform: uppercase; }
  /* --rc (Farbe der Seltenheit) kommt von der umgebenden Karte */
  .rarity-label { color: var(--rc); }
  .quest-xp { margin-left: auto; color: #ffe28a; white-space: nowrap; }
  .quest-xp.dim { opacity: 0.55; }
</style>
