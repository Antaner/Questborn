<!-- "Trade Offer": Wunsch nennen, Claude bietet eine Quest an; annehmen, nachverhandeln oder ablehnen -->
<script>
  import { KINDS, KIND_KEYS, RARITY_KEYS } from "../lib/config.js";
  import { normalizeStats } from "../lib/stats.js";
  import { xpFor } from "../lib/xp.js";
  import { game } from "../lib/game.svelte.js";
  import { ai, askClaudeJson } from "../lib/ai.svelte.js";
  import { TRADE_PROMPT, TRADE_SCHEMA } from "../lib/prompts.js";
  import QuestCard from "./QuestCard.svelte";

  /** @typedef {import("../lib/types.js").QuestKind} QuestKind */
  /** @typedef {import("../lib/types.js").Rarity} Rarity */
  /** @typedef {{text: string, description: string, kind: QuestKind, rarity: Rarity, once: boolean, stats: string[], pitch: string}} TradeQuest */

  let wish = $state("");
  let counter = $state("");
  let loading = $state(false);
  let error = $state("");
  let accepted = $state("");
  /** Verhandlungsverlauf: alle Angebote und Gegenangebote der laufenden Runde */
  /** @type {{offer: TradeQuest, counter?: string}[]} */
  let rounds = $state([]);

  const current = $derived(rounds.at(-1)?.offer ?? null);

  /** @param {TradeQuest} o */
  const describe = (o) =>
    `"${o.text}" (${o.kind}, ${o.rarity}, stats: ${o.stats.join(", ")}) – ${o.description}`;

  function buildRequest() {
    let user = `What I'd like to achieve: ${wish.trim()}`;
    if (ai.interests.trim()) user += `\nAbout me, my goals & comfort zone: ${ai.interests.trim()}`;
    user += `\nI'm level ${game.lvl.level}.`;
    if (game.isLocked("odyssey")) user += "\nOdysseys are still locked for me, so offer a side or main quest.";
    rounds.forEach((r, i) => {
      user += `\nYour offer #${i + 1}: ${describe(r.offer)}`;
      if (r.counter) user += `\nMy counter-offer: ${r.counter}`;
    });
    const ctx = ai.contextText();
    if (ctx) user += `\n${ctx}`;
    return user;
  }

  async function ask() {
    if (!ai.apiKey || loading || !wish.trim()) return;
    loading = true;
    error = "";
    accepted = "";
    try {
      const data = await askClaudeJson(TRADE_PROMPT, buildRequest(), TRADE_SCHEMA);
      const text = String(data.text ?? "").trim().slice(0, 140);
      const stats = normalizeStats(data.stats);
      if (!text || !RARITY_KEYS.includes(data.rarity) || !KIND_KEYS.includes(data.kind) || !stats.length) {
        throw new Error("The offer was invalid. Please try again.");
      }
      rounds.push({
        offer: {
          text,
          description: String(data.description ?? "").trim().slice(0, 500),
          kind: data.kind,
          rarity: data.rarity,
          once: data.once === true,
          stats,
          pitch: String(data.pitch ?? "").trim().slice(0, 300),
        },
      });
    } catch (e) {
      // Fehlgeschlagenes Gegenangebot zurücknehmen, damit man es erneut senden kann
      const last = rounds.at(-1);
      if (last?.counter) {
        counter = last.counter;
        last.counter = undefined;
      }
      error = e instanceof Error ? e.message : String(e);
    }
    loading = false;
  }

  function start() {
    rounds = [];
    ask();
  }

  function sendCounter() {
    const last = rounds.at(-1);
    if (!last || loading || !counter.trim()) return;
    last.counter = counter.trim();
    counter = "";
    ask();
  }

  function accept() {
    if (!current || loading) return;
    if (game.spinning) {
      error = "Wait for the current roll to finish, then accept.";
      return;
    }
    const { pitch, ...quest } = current;
    const added = game.addQuest(quest);
    if (game.canAcceptFromList(added)) {
      game.acceptFromList(added);
      accepted = `✓ “${quest.text}” is now your active ${KINDS[quest.kind].label}.`;
    } else {
      accepted = `✓ “${quest.text}” was added to your quests. It can be started once Odysseys are unlocked.`;
    }
    reset();
  }

  function reset() {
    rounds = [];
    counter = "";
    error = "";
    wish = "";
  }

  function decline() {
    if (loading) return;
    reset();
    accepted = "";
  }
</script>

<section class="block">
  <h3 class="sec-title">Trade Offer</h3>
  <p class="blurb">Tell the merchant what you'd like to achieve. They'll offer a quest based on your interests and comfort zone – accept it, haggle, or walk away.</p>

  {#if !current}
    <textarea
      aria-label="What would you like to achieve?"
      bind:value={wish}
      placeholder="What would you like to achieve? e.g. get back into running"
    ></textarea>
    <div class="row-actions">
      <button class="btn" onclick={start} disabled={!ai.apiKey || loading || !wish.trim()}>
        {loading ? "Haggling..." : "🤝 Ask for an offer"}
      </button>
      {#if !ai.apiKey}<span class="small-hint">Add an API key in Quest ideas first.</span>{/if}
    </div>
  {:else}
    <p class="small-hint left">Your wish: {wish}</p>
    {#if current.pitch}<p class="pitch">“{current.pitch}”</p>{/if}
    <QuestCard quest={{ ...current, xp: xpFor(current.kind, current.rarity) }} />
    <p class="small-hint left">Offer #{rounds.length}{current.once ? " · One-time" : " · Repeatable"}</p>
    {#if game.activeByKind[current.kind]}
      <p class="small-hint left">Accepting replaces your current {KINDS[current.kind].label}, which will be marked abandoned.</p>
    {/if}

    <textarea
      aria-label="Counter-offer"
      bind:value={counter}
      disabled={loading}
      placeholder="Counter-offer, e.g. make it shorter, more social, or a bit harder..."
    ></textarea>
    <div class="row-actions">
      <button class="btn success" onclick={accept} disabled={loading}>✓ Accept</button>
      <button class="btn" onclick={sendCounter} disabled={loading || !counter.trim()}>
        {loading ? "Haggling..." : "↺ Counter-offer"}
      </button>
      <button class="btn ghost" onclick={decline} disabled={loading}>✗ Decline</button>
    </div>
  {/if}

  {#if error}<p class="error">{error}</p>{/if}
  {#if accepted}<p class="small-hint left">{accepted}</p>{/if}
</section>

<style>
  .pitch {
    font-style: italic;
    opacity: 0.8;
  }
</style>
