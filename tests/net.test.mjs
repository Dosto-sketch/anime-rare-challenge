// Online message security: run with `npm test`.
import test from "node:test";
import assert from "node:assert/strict";
import { roomSecrets, newIdentity, seal, unseal, connect, newCode, validCode, cleanCode, CODE_LEN } from "../js/net.js";

test("room codes are random, the right length, and easy to type", () => {
  const codes = new Set(Array.from({ length: 200 }, newCode));
  assert.ok(codes.size > 195);
  for (const c of codes) assert.ok(validCode(c) && c.length === CODE_LEN, c);
  assert.equal(cleanCode(" ab-c2 34 "), "ABC234");
  assert.equal(validCode("ABC0O1"), false); // 0, O and 1 are never used
});

test("the topic hides the room code, and each code has its own topic and key", async () => {
  const a = await roomSecrets("ABC234"), b = await roomSecrets("ABC235");
  assert.ok(!a.topic.includes("ABC234"));
  assert.notEqual(a.topic, b.topic);
  assert.equal(a.topic, (await roomSecrets("ABC234")).topic);
});

test("a sealed message opens only with the room key, and says who sent it", async () => {
  const room = await roomSecrets("ABC234"), other = await roomSecrets("XYZ789");
  const me = await newIdentity();
  const text = await seal(room.key, me, { t: "answer", text: "لوفي" });
  assert.ok(!text.includes("answer") && !text.includes("لوفي"));
  const m = await unseal(room.key, text);
  assert.equal(m.from, me.id);
  assert.equal(m.body.text, "لوفي");
  assert.equal(await unseal(other.key, text), null);
});

test("a changed message is refused", async () => {
  const room = await roomSecrets("ABC234"), me = await newIdentity();
  const text = await seal(room.key, me, { t: "answer", text: "لوفي" });
  const bytes = Uint8Array.from(atob(text), c => c.charCodeAt(0));
  bytes[bytes.length - 5] ^= 1;
  assert.equal(await unseal(room.key, btoa(String.fromCharCode(...bytes))), null);
  assert.equal(await unseal(room.key, "not a message"), null);
});

test("someone with the room code can't sign as another player", async () => {
  const room = await roomSecrets("ABC234");
  const victim = await newIdentity(), attacker = await newIdentity();
  // the attacker copies the victim's public key into its own message, but signs with its own key
  const forged = await seal(room.key, { ...attacker, pub: victim.pub }, { t: "bye" });
  assert.equal(await unseal(room.key, forged), null);
  const own = await unseal(room.key, await seal(room.key, attacker, { t: "bye" }));
  assert.notEqual(own.from, victim.id);
});

// A pretend relay: every client sees every message on the topics it subscribed to, twice (two relays).
function fakeMqtt() {
  const subs = [];
  return {
    subs,
    connect() {
      const handlers = {};
      const c = {
        connected: true,
        on(ev, fn) { handlers[ev] = fn; if (ev === "connect") queueMicrotask(fn); return c; },
        subscribe(topic, _o, cb) { subs.push({ topic, c: handlers }); cb(null); },
        publish(topic, text) { for (const s of subs) if (s.topic === topic) queueMicrotask(() => s.c.message?.(topic, Buffer.from(text))); },
        end() { c.connected = false; },
      };
      return c;
    },
  };
}
const tick = (ms = 300) => new Promise(r => setTimeout(r, ms));

test("each message arrives once, in order, and old ones played back are dropped", async () => {
  globalThis.mqtt = fakeMqtt();
  const room = await roomSecrets("ABC234");
  const host = await newIdentity(), guest = await newIdentity();
  const got = [];
  const h = connect({ ...room, ident: host, listen: "up", onMsg: (from, m) => got.push([from, m.n]), onReady() {} });
  const g = connect({ ...room, ident: guest, listen: "down", onMsg() {}, onReady() {} });
  await tick(50);
  g.send("up", { n: 1 }); g.send("up", { n: 2 });
  await tick();
  // copy the guest's first message off the relay and send it again later
  const replay = await seal(room.key, { ...guest, seq: 0 }, { n: 1 });
  globalThis.mqtt.subs.filter(s => s.topic.endsWith("/up")).forEach(s => s.c.message(room.topic + "/up", Buffer.from(replay)));
  await tick();
  assert.deepEqual(got, [[guest.id, 1], [guest.id, 2]]);
  h.close(); g.close();
});
