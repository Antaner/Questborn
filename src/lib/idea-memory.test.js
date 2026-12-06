import { test } from "node:test";
import { strict as assert } from "node:assert";
import { ideaContext, ideaKey, readIdeaMemory, rememberIdeas } from "./idea-memory.js";

test("idea context includes existing quest descriptions and recent suggestions", () => {
  const context = ideaContext([{ text: "Play darts", description: "A solo match" }], ["Learn pottery"]);
  assert.match(context, /Play darts/);
  assert.match(context, /A solo match/);
  assert.match(context, /Learn pottery/);
  assert.match(context, /same activity or goal/);
});

test("suggestion memory deduplicates normalized titles and keeps the latest 50", () => {
  assert.equal(ideaKey(" Play Darts! "), ideaKey("play darts"));
  assert.deepEqual(rememberIdeas(["Play darts!"], ["play darts"]), ["play darts"]);
  const titles = Array.from({ length: 60 }, (_, i) => `Idea ${i}`);
  assert.deepEqual(rememberIdeas([], titles), titles.slice(-50));
});

test("stored memory ignores invalid data and is bounded", () => {
  assert.deepEqual(readIdeaMemory(null), []);
  assert.deepEqual(readIdeaMemory([null, "", 42, "An idea"]), ["An idea"]);
  assert.equal(readIdeaMemory(Array(55).fill("idea")).length, 50);
});