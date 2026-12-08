<!--
  Questborn: das Grundgerüst der Seite.
  Jeder Bereich ist eine eigene Komponente in src/components/.
  Der Spielstand liegt in src/lib/game.svelte.js, die KI in src/lib/ai.svelte.js.
-->
<script>
  import CharacterPanel from "./components/CharacterPanel.svelte";
  import StatsPanel from "./components/StatsPanel.svelte";
  import QuickComplete from "./components/QuickComplete.svelte";
  import TradeOffer from "./components/TradeOffer.svelte";
  import Celebration from "./components/Celebration.svelte";
  import ActiveQuests from "./components/ActiveQuests.svelte";
  import QuestRoller from "./components/QuestRoller.svelte";
  import QuestOffers from "./components/QuestOffers.svelte";
  import AddQuest from "./components/AddQuest.svelte";
  import QuestList from "./components/QuestList.svelte";
  import QuestIdeas from "./components/QuestIdeas.svelte";
  import QuestLog from "./components/QuestLog.svelte";
</script>

<main>

  <div class="dashboard">
    <!-- Linke Spalte -->
    <aside class="dashboard-side">
      <StatsPanel />
      <QuickComplete />
      <TradeOffer />
    </aside>

    <!-- Mitte -->
    <div class="dashboard-center">
      <header>
        <p class="eyebrow">⚔ roll a quest, level up your life</p>
        <h1>Questborn</h1>
      </header>
      <CharacterPanel />
      <Celebration />
      <ActiveQuests />
      <QuestRoller />
      <QuestOffers />
      <AddQuest />
      <QuestIdeas />
      <QuestList />
    </div>

    <!-- Rechte Spalte -->
    <QuestLog />
  </div>
</main>

<style>
  main {
    max-width: 1800px;
    margin: 0 auto;
    padding: 2rem 0 4rem;
  }
  @media (max-width: 680px) {
    main { padding: 2rem 1rem 4rem; }
  }

  /* Titel */
  header {
    text-align: center;
    margin-bottom: 1.5rem;
  }
  .eyebrow {
    margin: 0;
    font-size: 0.8rem;
    letter-spacing: 0.25em;
    text-transform: uppercase;
    opacity: 0.6;
  }
  h1 {
    margin: 0.3rem 0 0;
    padding-bottom: 0.15em;
    font-size: 3.5rem;
    font-weight: 800;
    line-height: 1.25;
    letter-spacing: 0.02em;
    background: linear-gradient(90deg, #ffd86b, #ff7eb3 50%, #a78bfa);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 0 18px rgba(167, 139, 250, 0.45));
  }
</style>
