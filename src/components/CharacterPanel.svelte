<!-- Level, Titel und XP-Balken ganz oben -->
<script>
  import { game } from "../lib/game.svelte.js";

  const lvl = $derived(game.lvl);
</script>

<section class="char">
  <div class="lvl" aria-label="Level {lvl.level}">
    <svg viewBox="0 0 100 100" aria-hidden="true"><text x="51" y="46" text-anchor="middle" dominant-baseline="central">{lvl.level}</text></svg>
  </div>
  <div class="char-main">
    <p class="char-title">{game.title}</p>
    <div
      class="bar"
      role="progressbar"
      aria-label="XP to next level"
      aria-valuemin="0"
      aria-valuemax={lvl.need}
      aria-valuenow={lvl.into}
    >
      <div class="fill" style="width: {Math.min(100, (lvl.into / lvl.need) * 100)}%"></div>
    </div>
    <p class="char-meta">
      <span class="char-xp">{lvl.into} / {lvl.need}✦ XP</span>
      <span>⚡ {game.done.side} &nbsp;⚔ {game.done.main} &nbsp;⛰ {game.done.odyssey} done</span>
    </p>
  </div>
</section>

<style>
  .char {
    position: relative;
    display: flex;
    align-items: center;
    max-width: 40rem;
    margin: 0 auto;
    gap: 1rem;
    padding: 1rem 1.1rem;
    background: radial-gradient(ellipse at 5% 0%, rgba(255, 126, 179, 0.18), transparent 42%), linear-gradient(120deg, #29203f, #191a2b 75%);
    border: 1px solid rgba(200, 169, 255, 0.35);
    border-radius: 18px;
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.25), inset 0 1px rgba(255, 255, 255, 0.12), 0 0 24px rgba(167, 139, 250, 0.12);
    backdrop-filter: blur(8px);
  }
  .lvl {
    flex: none;
    display: grid;
    place-items: center;
    width: 3.6rem;
    height: 3.6rem;
    font-size: 1.6rem;
    font-weight: 800;
    line-height: 1;
    border-radius: 50%;
    border: 2px solid transparent;
    background:
      linear-gradient(#1a1730, #1a1730) padding-box,
      linear-gradient(135deg, #ffd86b, #ff7eb3, #a78bfa) border-box;
    color: #fff3d4;
    text-shadow: 0 0 14px rgba(255, 216, 107, 0.55);
    box-shadow: 0 0 0 4px rgba(167, 139, 250, 0.08), 0 0 22px rgba(167, 139, 250, 0.45), inset 0 0 16px rgba(255, 126, 179, 0.12);
  }
  .char-main {
    flex: 1;
    min-width: 0;
  }
  .lvl svg { width: 100%; height: 100%; overflow: visible; fill: currentColor; font-size: 50px; font-weight: 800; }
  .char-title {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: #f5eaff;
  }
  .bar {
    height: 0.7rem;
    margin: 0.55rem 0;
    overflow: hidden;
    background: rgba(8, 8, 20, 0.55);
    box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.09);
    border-radius: 999px;
  }
  .fill {
    height: 100%;
    background: linear-gradient(180deg, rgba(255, 255, 255, 0.3), transparent 55%), linear-gradient(90deg, #ffd86b, #ff7eb3, #a78bfa);
    border-radius: 999px;
    box-shadow: 0 0 12px rgba(255, 126, 179, 0.65);
    transition: width 0.8s ease;
  }
  .char-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.2rem 0.8rem;
    margin: 0;
    font-size: 0.8rem;
    color: #c9c1db;
  }
  .char-xp{
    font-family: "Trebuchet MS", system-ui, sans-serif;
    font-size: 0.7rem;
    font-weight: 900;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #ffe28a;
  }
</style>
