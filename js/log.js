// ---------- What players answer, kept to make the questions better ----------
// Each answer (the name typed, game, question, what was written, right or wrong) is encrypted here, on the player's device,
// with a public key (ECDH P-256 + AES-GCM), and left with the message relay the online rooms use.
// Nothing here can read it back. LOG_TO null: nothing is collected and nothing is sent.
// The privacy page and the notes beside the name fields follow LOG_TO by themselves.
export const LOG_TO = { url: "wss://broker.hivemq.com:8884/mqtt", topic: "rq7/211e4d3dfa5966a01ac7a9187ae29623", key: "BE2ddbxgx0bdXWtHNfrFVGpEvShNXloZ8bOytUTyiBwL0AdrL+mcMPqFAGW2vCWmdhs1o9FpFf2dd+Reic8Wluc=" };

const KEY = "oddo-log", DEVICE = "oddo-device", FULL = 30, SLOTS = 40; // a page of 30 answers is sent again as it fills; 40 pages a device, then the oldest is written over
const here = typeof location !== "undefined";
const test = () => { try { return location.hostname === "localhost" && JSON.parse(localStorage.getItem("oddo-log-to")) || null; } catch { return null; } }; // tests only
const to = () => { const t = here ? test() : null; return t || (here && LOG_TO && /^https:/.test(location.protocol) && !/^(localhost|127\.)/.test(location.hostname) && globalThis.crypto?.subtle ? LOG_TO : null); };
export const collects = () => here && !!(LOG_TO || test());
export const NOTE = "نحفظ اسمك وإجاباتك عشان نحسّن الأسئلة.";
export const noteHTML = () => collects() ? `<p class="own-note">${NOTE} <a href="#privacy">التفاصيل</a></p>` : "";

const load = () => { try { const l = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(l) ? l.filter(p => Array.isArray(p?.l)) : []; } catch { return []; } }; // pages: { n, l: answers, due }
const save = l => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(-12))); } catch {} };
// Random letters that tell two unnamed players apart. Only ever used here.
function device() {
  let d = ""; try { d = localStorage.getItem(DEVICE) || ""; } catch {}
  if (!/^[A-Z2-9]{12}$/.test(d)) { d = [...crypto.getRandomValues(new Uint8Array(12))].map(n => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[n % 31]).join(""); try { localStorage.setItem(DEVICE, d); } catch {} }
  return d;
}
let label = (game, theme) => [game, theme]; // their names in Arabic, handed over by js/app.js
export const nameWith = f => { label = f; };
const cut = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);

// { who, game, theme, q, a, ok, pts }: one answer. Never throws and never waits: a game goes on without it.
export function logAnswer(x) {
  if (!to() || !cut(x.a, 60)) return;
  const [game, theme] = label(x.game, x.theme), l = load().filter((p, i, all) => p.due || i === all.length - 1);
  let p = l.at(-1); if (!p || p.l.length >= FULL) l.push(p = { n: p ? p.n + 1 : 0, l: [] });
  p.l.push([Math.random().toString(36).slice(2, 10), Date.now(), cut(x.who, 18), cut(game, 24), cut(theme, 40), cut(x.q, 160), cut(x.a, 60), x.ok ? 1 : 0, Math.round(x.pts) || 0]); p.due = 1;
  save(l); timer ||= setTimeout(flush, 2500);
}

const enc = new TextEncoder(), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const join = (...l) => { const o = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };
// Only the holder of the other half of `key` can open what comes out: 65 bytes of a one-time public key, 12 of iv, the text.
export async function lock(key, text) {
  const s = crypto.subtle, C = { name: "ECDH", namedCurve: "P-256" }, one = await s.generateKey(C, false, ["deriveKey"]);
  const k = await s.deriveKey({ name: "ECDH", public: await s.importKey("raw", unb64(key), C, false, []) }, one.privateKey, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return join(new Uint8Array(await s.exportKey("raw", one.publicKey)), iv, new Uint8Array(await s.encrypt({ name: "AES-GCM", iv }, k, enc.encode(text))));
}
// The three MQTT packets this needs, so a visit doesn't have to fetch the whole library (330 KB) for them.
const str = s => { const b = enc.encode(s); return join([b.length >> 8, b.length & 255], b); };
const packet = (type, body) => { const len = []; let n = body.length; do { const b = n % 128; n = (n - b) / 128; len.push(n ? b | 128 : b); } while (n); return join([type], len, body); };
function put(url, list) { // [[topic, bytes]] → resolves when the relay has confirmed them all
  return new Promise((ok, no) => {
    const ws = new WebSocket(url, "mqtt"), wait = new Set(list.map((_, i) => i + 1)), end = f => { clearTimeout(t); try { ws.close(); } catch {} f(); }, t = setTimeout(() => end(no), 12000);
    ws.binaryType = "arraybuffer"; ws.onerror = ws.onclose = () => end(no);
    ws.onopen = () => ws.send(packet(0x10, join(str("MQTT"), [4, 2, 0, 60], str("rq_" + Math.random().toString(36).slice(2, 12)))));
    ws.onmessage = e => {
      const b = new Uint8Array(e.data);
      for (let i = 0; i + 3 < b.length; i += 4) { // both answers are four bytes long
        if (b[i] === 0x20) { if (b[i + 3]) return end(no); list.forEach(([topic, x], k) => ws.send(packet(0x33, join(str(topic), [0, k + 1], x)))); }
        else if (b[i] === 0x40) { wait.delete(b[i + 2] << 8 | b[i + 3]); if (!wait.size) return end(ok); }
      }
    };
  });
}

let timer = null, busy = false, fails = 0;
async function flush() {
  clearTimeout(timer); timer = null;
  const T = to(), l = T ? load().filter(p => p.due) : []; if (!l.length || busy) return;
  busy = true;
  try {
    const d = device(), out = [];
    for (const p of l) out.push([`${T.topic}/${d}/${p.n % SLOTS}`, await lock(T.key, JSON.stringify({ d: d.slice(0, 4), l: p.l }))]);
    await put(T.url, out); fails = 0;
    const had = new Map(l.map(p => [p.n, p.l.length])); save(load().map(p => had.get(p.n) === p.l.length ? { ...p, due: 0 } : p));
  } catch { fails++; }
  busy = false;
  if (fails < 5 && load().some(p => p.due)) timer ||= setTimeout(flush, fails ? 30000 * fails : 1000);
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flush(); });
  setTimeout(flush, 4000); // what an earlier visit could not send
}
