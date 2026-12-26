// ---------- Online transport ----------
// Browsers in a room talk through public MQTT relays (no server of our own). The relays are public, so:
// - the topic is a hash of the room code: listening to the relay doesn't list the rooms or their codes;
// - every message is encrypted (AES-GCM) with a key made from the room code: only people with the code can read it;
// - every message is signed by its sender's own key (ECDSA P-256), and a player's id is the hash of that key:
//   nobody can send answers in someone else's name, or pretend to be the host, even with the room code;
// - every sender numbers its messages, and older numbers are dropped: an old message can't be played back.

const subtle = globalThis.crypto?.subtle;
const enc = new TextEncoder(), dec = new TextDecoder();

export const PROTOCOL = 7;
export const CODE_LEN = 6;
export const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I/L
export const BROKERS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"];
// Web Crypto only exists on https:// (and localhost).
export const secureOK = !!subtle;

export function newCode() {
  return [...globalThis.crypto.getRandomValues(new Uint32Array(CODE_LEN))].map(n => CODE_CHARS[n % CODE_CHARS.length]).join("");
}
export const cleanCode = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");
export const validCode = s => s.length === CODE_LEN && [...s].every(c => CODE_CHARS.includes(c));

const b64 = buf => { let s = ""; for (const b of new Uint8Array(buf)) s += String.fromCharCode(b); return btoa(s); };
const unb64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
const hex = bytes => [...bytes].map(b => b.toString(16).padStart(2, "0")).join("");
const sha256 = async data => new Uint8Array(await subtle.digest("SHA-256", typeof data === "string" ? enc.encode(data) : data));
const idOf = async raw => "p" + hex(await sha256(raw)).slice(0, 20);
const ECDSA = { name: "ECDSA", namedCurve: "P-256" }, SIGN = { name: "ECDSA", hash: "SHA-256" };

// Topic and key for a room code. Same code → same topic and key in every browser.
export async function roomSecrets(code) {
  const topic = "rq" + PROTOCOL + "/" + hex(await sha256(`anime-rare-challenge/topic/${code}`)).slice(0, 32);
  const base = await subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveKey"]);
  const key = await subtle.deriveKey(
    { name: "PBKDF2", salt: enc.encode(`anime-rare-challenge/key/v${PROTOCOL}`), iterations: 200000, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  return { topic, key };
}

// A fresh signing key for this visit; the id other players see is derived from it.
export async function newIdentity() {
  const pair = await subtle.generateKey(ECDSA, false, ["sign", "verify"]);
  const raw = new Uint8Array(await subtle.exportKey("raw", pair.publicKey));
  return { id: await idOf(raw), pub: b64(raw), priv: pair.privateKey, seq: 0 };
}

// body (a plain object) → text for the relay
export async function seal(key, me, body) {
  const b = JSON.stringify({ ...body, seq: ++me.seq });
  const s = b64(await subtle.sign(SIGN, me.priv, enc.encode(b)));
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify({ b, p: me.pub, s }))));
  const out = new Uint8Array(iv.length + ct.length); out.set(iv); out.set(ct, iv.length);
  return b64(out);
}

const keys = new Map(); // public key → { key, id }
// text from the relay → { from, body }, or null if it isn't a valid message for this room
export async function unseal(key, text) {
  try {
    const all = unb64(String(text));
    if (all.length < 40) return null;
    const plain = await subtle.decrypt({ name: "AES-GCM", iv: all.slice(0, 12) }, key, all.slice(12));
    const { b, p, s } = JSON.parse(dec.decode(plain));
    if (typeof b !== "string" || typeof p !== "string" || typeof s !== "string") return null;
    let k = keys.get(p);
    if (!k) {
      const raw = unb64(p);
      k = { key: await subtle.importKey("raw", raw, ECDSA, false, ["verify"]), id: await idOf(raw) };
      if (keys.size > 200) keys.clear();
      keys.set(p, k);
    }
    if (!(await subtle.verify(SIGN, k.key, unb64(s), enc.encode(b)))) return null;
    const body = JSON.parse(b);
    if (!body || typeof body !== "object" || Array.isArray(body) || !Number.isInteger(body.seq)) return null;
    return { from: k.id, body };
  } catch { return null; }
}

// The messaging library, kept with the site and fetched the first time a room is opened (330 KB nobody else should wait for).
let lib = null;
export const library = () => globalThis.mqtt ? Promise.resolve() : lib ||= new Promise((ok, no) => { const s = document.createElement("script"); s.src = new URL("./vendor/mqtt.min.js", import.meta.url).href; s.onload = ok; s.onerror = () => { lib = null; s.remove(); no(new Error("mqtt")); }; document.head.append(s); });

// Connect to every relay at once (any one being down is fine). `listen` is "up" (host: messages from players)
// or "down" (players: messages from the host). onMsg(from, body) gets each new message once, in order.
export function connect({ topic, key, ident, listen, onMsg, onReady }) {
  let ready = false, over = false, clients = [], inbox = Promise.resolve(), outbox = Promise.resolve();
  const last = new Map(); // sender → last message number seen
  const take = payload => {
    inbox = inbox.then(async () => {
      const m = await unseal(key, payload);
      if (!m || m.from === ident.id || m.body.seq <= (last.get(m.from) || 0)) return;
      if (last.size > 500) last.clear();
      last.set(m.from, m.body.seq);
      onMsg(m.from, m.body);
    });
  };
  const open = () => { if (!over) clients = BROKERS.map(url => {
    const c = globalThis.mqtt.connect(url, { clientId: "rq_" + Math.random().toString(36).slice(2, 12), clean: true, connectTimeout: 10000, reconnectPeriod: 3000, keepalive: 30 });
    c.on("connect", () => c.subscribe(`${topic}/${listen}`, { qos: 0 }, err => { if (!err && !ready) { ready = true; onReady(); } }));
    c.on("message", (_t, payload) => take(payload.toString()));
    c.on("error", () => {});
    return c;
  }); };
  if (globalThis.mqtt) open(); else library().then(open, () => {}); // without it the room's own "could not connect" shows
  return {
    send(dir, body) {
      outbox = outbox.then(async () => {
        const text = await seal(key, ident, body);
        for (const c of clients) if (c.connected) c.publish(`${topic}/${dir}`, text, { qos: 0 });
      }).catch(() => {});
    },
    close() { over = true; for (const c of clients) { try { c.end(true); } catch {} } },
  };
}

// A short fingerprint of a question bank, so players with different versions of the page notice.
export function bankId(questions) {
  const s = JSON.stringify(questions.map(Q => [Q.q, Q.a.map(a => [a[0], a[1], a[2], a[3]])]));
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16);
}
