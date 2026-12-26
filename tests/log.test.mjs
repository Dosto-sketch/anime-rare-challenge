import test from "node:test"; import assert from "node:assert/strict";
import { answered, begin, newTable, act } from "../js/play.js"; import "../js/play2.js";
import { collects, lock, LOG_TO } from "../js/log.js"; import { PAGES } from "../js/pages.js";

test("answers are read from games of questions, and never from the secret ones", async () => {
  const ps = [1, 2, 3, 4, 5, 6].map(i => ({ id: "p" + i, name: "ل" + i }));
  const T = newTable(ps, true); await begin(T, "rare", "op"); const f = answered(T, "p1", "say", "كلمة ما هي إجابة"); act(T, "p1", "say", "كلمة ما هي إجابة"); const r = f();
  assert.equal(r.who, "ل1"); assert.equal(r.theme, "op"); assert.equal(r.ok, false); assert.equal(answered(T, "p1", "skip"), null);
  const Q = newTable(ps, false); await begin(Q, "quiz", "anime"); const c = Q.g.c, h = answered(Q, "p2", "pick", c.right); act(Q, "p2", "pick", c.right); assert.deepEqual([h().ok, h().a, h().q, h().who], [true, c.right, c.q, "ل2"]);
  for (const k of ["mafia", "out", "fib", "draw", "dare", "who"]) { const S = newTable(ps, false); try { await begin(S, k, k === "mafia" ? "city" : "op"); } catch { continue; } for (const a of ["say", "pick", "side", "vote", "ok"]) assert.equal(answered(S, "p1", a, "p2"), null, k + " " + a); }
});
test("nothing is collected outside a browser, and the privacy page follows", () => {
  assert.equal(collects(), false); assert.match(PAGES.privacy.body, /ما نجمع اسمك/);
});
test("an answer is locked: only the other half of the key opens it", async () => {
  const s = crypto.subtle, C = { name: "ECDH", namedCurve: "P-256" }, me = await s.generateKey(C, true, ["deriveKey"]), other = await s.generateKey(C, true, ["deriveKey"]);
  const pub = Buffer.from(await s.exportKey("raw", me.publicKey)).toString("base64"), b = await lock(pub, "سعد: باغي");
  const open = async priv => { const k = await s.deriveKey({ name: "ECDH", public: await s.importKey("raw", b.slice(0, 65), C, false, []) }, priv, { name: "AES-GCM", length: 256 }, false, ["decrypt"]); return new TextDecoder().decode(await s.decrypt({ name: "AES-GCM", iv: b.slice(65, 77) }, k, b.slice(77))); };
  assert.equal(await open(me.privateKey), "سعد: باغي"); await assert.rejects(open(other.privateKey)); assert.ok(!Buffer.from(b).includes("سعد"));
  assert.equal(Buffer.from(LOG_TO.key, "base64").length, 65); await s.importKey("raw", Buffer.from(LOG_TO.key, "base64"), C, false, []); assert.deepEqual(Object.keys(LOG_TO), ["url", "topic", "key"]); // the public half, and nothing else
});
