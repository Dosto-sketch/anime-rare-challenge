// ---------- "My answer is right but isn't there": reports kept for review ----------
// The site has no server of its own. The counter service it already uses keeps whole numbers, so a report
// (game, question, what was typed; nothing about the player) is written as a few numbers, eight letters in each:
//   rep = how many reports so far; rep-<n>-<k> = piece k of report n.
// `node scripts/reports.mjs` reads them back. A report waits on the device until it has been sent.
import { API, ANS_NS, h, live } from "./stats.js";

const LETTERS = " ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىيabcdefghijklmnopqrstuvwxyz0123456789-|,.";
const BASE = LETTERS.length + 1, PIECE = 8; // 76^8 still fits a safe integer
const END = ".";                           // only ever the last letter: a report without it is incomplete

const clean = s => String(s).toLowerCase().replace(/[ً-ٰٟـ]/g, "").replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660)
  .replace(/[|,.]/g, " ").split("").map(c => LETTERS.includes(c) ? c : " ").join("").replace(/\s+/g, " ").trim().slice(0, 30);

export function encode(gameId, q, texts) {
  const s = `${gameId}|${h(q)}|${texts.map(clean).filter(Boolean).slice(0, 3).join(",")}${END}`, out = [];
  for (let i = 0; i < s.length; i += PIECE) out.push([...s.slice(i, i + PIECE)].reduce((n, c) => n * BASE + LETTERS.indexOf(c) + 1, 0));
  return out;
}
// { game, q (hash), texts }, or null when a piece is missing or it was not written by this game.
export function decode(numbers) {
  let s = "";
  for (let n of numbers) {
    let part = "";
    if (!Number.isSafeInteger(n) || n <= 0) return null;
    while (n > 0) { const d = n % BASE; if (!d) return null; part = LETTERS[d - 1] + part; n = (n - d) / BASE; }
    s += part;
  }
  const m = s.match(/^([a-z0-9]+)\|([a-z0-9]+)\|([^|.]+)\.$/);
  return m && { game: m[1], q: m[2], texts: m[3].split(",") };
}

const KEY = "oddo-reports";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const save = list => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(-20))); } catch {} };
const wait = ms => new Promise(r => setTimeout(r, ms));
// The service allows 30 calls in 10 seconds and the results screen uses many of them: wait and try again.
async function call(path, method = "GET") {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`${API}/${path}`, { mode: "cors", method });
    if (r.status !== 429) return r;
    await wait(5000);
  }
  throw new Error("busy");
}

let sending = null;
async function flush() {
  for (let item; (item = load()[0]);) {
    const keep = () => save([item, ...load().slice(1)]);
    if (!item.n) {
      const r = await call(`hit/${ANS_NS}/rep`);
      if (!r.ok) throw new Error("rep " + r.status);
      item.n = (await r.json()).value; item.k = 0; keep();
    }
    for (; item.k < item.nums.length; item.k++, keep()) {
      const r = await call(`create/${ANS_NS}/rep-${item.n}-${item.k}?initializer=${item.nums[item.k]}`, "POST");
      if (!r.ok && r.status !== 409) throw new Error("piece " + r.status); // 409: this piece already arrived
    }
    save(load().slice(1));
  }
}
// Sends what is waiting; true when nothing is left.
export function sendReports() {
  if (!live()) return Promise.resolve(false);
  return sending ||= flush().then(() => true, () => false).finally(() => { sending = null; });
}
export async function report(gameId, q, texts) {
  save([...load(), { nums: encode(gameId, q, texts) }]);
  if (sending) await sending; // one started before this report was added
  return sendReports();
}
