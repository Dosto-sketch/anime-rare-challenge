import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { AVATARS } from "../js/avatars.js";
import { GAMES } from "../js/games.js";

test("every ready-made profile picture belongs to a game and has its file, and no file is left over", () => {
  const want = [];
  for (const [id, names] of Object.entries(AVATARS)) {
    assert.ok(GAMES[id], id);
    assert.equal(new Set(names).size, names.length, `${id}: a name is there twice`);
    names.forEach((_, i) => want.push(`${id}-${i + 1}.jpg`));
  }
  assert.deepEqual(fs.readdirSync(new URL("../img/av/", import.meta.url)).sort(), want.sort());
});
