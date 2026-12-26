import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GAMES } from "../js/games.js";
import { WORLDS } from "../js/worlds.js";

const css = readFileSync(new URL("../css/worlds.css", import.meta.url), "utf8");
const tokens = id => css.match(new RegExp(`^\\[data-world="${id}"\\] \\{(.*)\\}`, "m"))?.[1];

test("every game has its own world: a material, a panel and a way to land", () => {
  for (const id of Object.keys(GAMES)) {
    const w = WORLDS[id];
    assert.ok(w, `${id}: no world`);
    assert.ok(w.hit && w.miss, `${id}: no headings`);
    assert.ok(tokens(id), `${id}: no colours`);
    assert.ok(new RegExp(`\\.paper(?:\\[|:is\\([^)]*\\[)data-world="${id}"\\]`).test(css), `${id}: no panel`);
    assert.ok(css.includes(`@keyframes m-${w.move} `), `${id}: no move ${w.move}`);
  }
});

test("no two worlds share a material", () => {
  const seen = new Map();
  for (const id of Object.keys(WORLDS)) {
    const t = tokens(id);
    assert.ok(!seen.has(t), `${id} looks like ${seen.get(t)}`);
    seen.set(t, id);
  }
});
