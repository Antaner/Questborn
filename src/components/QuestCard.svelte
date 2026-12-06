<!-- Karte für eine aktive oder angebotene Quest. Buttons kommen als children. -->
<script>
  import { RARITIES } from "../lib/config.js";
  import QuestHeading from "./QuestHeading.svelte";
  import QuestStats from "./QuestStats.svelte";

  /**
   * @type {{
   *   quest: {text: string, description?: string, kind: import("../lib/types.js").QuestKind, rarity: import("../lib/types.js").Rarity, xp: number, stats?: string[]},
   *   children?: import("svelte").Snippet,
   * }}
   */
  let { quest, children } = $props();
</script>

<div class="tl-card qcard" class:mythic={quest.rarity === "mythic"} style="--rc: {RARITIES[quest.rarity].color}">
  <QuestHeading kind={quest.kind} rarity={quest.rarity} xp={quest.xp} />
  <p class="tl-title">{quest.text}</p>
  {#if quest.description}<p class="tl-meta">{quest.description}</p>{/if}
  <div class="chips small"><QuestStats stats={quest.stats} /></div>
  {@render children?.()}
</div>
