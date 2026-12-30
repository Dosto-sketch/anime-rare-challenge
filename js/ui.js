// ---------- Look: rarity tiers and icons ----------

import { pointsOf } from "./rarity.js";
// Every correct answer gets a tier from its points, like loot in a game. Points compare an answer with the
// most common answer of its own question (rarity.js), so each question has its common and its rare answers.
export const TIERS = [
  { id: "legendary", name: "أسطورية", min: 93 },
  { id: "epic", name: "ملحمية", min: 82 },
  { id: "rare", name: "نادرة", min: 64 },
  { id: "uncommon", name: "غير شائعة", min: 40 },
  { id: "common", name: "شائعة", min: 0 },
];
export const tierOfPoints = pts => TIERS.find(t => pts >= t.min);
export const tierOf = (pct, rates) => tierOfPoints(pointsOf(pct, rates));

const svg = (body, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${body}</svg>`;

export function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
export const ICONS = {
  back: svg(`<path d="M9 6l6 6-6 6"/>`, "data-way"),                       // points right: "back" in a right-to-left page
  forward: svg(`<path d="M15 6l-6 6 6 6"/>`, "data-way"),
  soundOn: svg(`<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>`),
  soundOff: svg(`<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>`),
  user: svg(`<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c1.2-3.3 3.8-5 7-5s5.8 1.7 7 5"/>`),
  users: svg(`<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.9-3 3-4.6 5.5-4.6s4.6 1.6 5.5 4.6"/><path d="M15.5 6.2a3 3 0 010 5.6M17.5 14.6c1.6.6 2.6 2 3 4.4"/>`),
  download: svg(`<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>`),
  share: svg(`<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>`),
  copy: svg(`<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 00-1.5-1.5H6A1.5 1.5 0 004.5 6v8A1.5 1.5 0 006 15.5h2.5"/>`),
  check: svg(`<path d="M5 12.5l4.5 4.5L19 7.5"/>`),
  x: svg(`<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>`),
  clock: svg(`<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>`),
  crown: svg(`<path d="M4 8l4 4 4-6 4 6 4-4-1.6 10H5.6z"/><path d="M6 20.5h12"/>`),
  door: svg(`<path d="M14 4.5H6.5v15H14"/><path d="M10.5 12H20M17 9l3 3-3 3"/>`),
  grid: svg(`<rect x="4.5" y="4.5" width="6" height="6" rx="1.5"/><rect x="13.5" y="4.5" width="6" height="6" rx="1.5"/><rect x="4.5" y="13.5" width="6" height="6" rx="1.5"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.5"/>`),
  replay: svg(`<path d="M5 12a7 7 0 1 0 2.1-5"/><path d="M5 4.5V9h4.5"/>`),
  send: svg(`<path d="M19.5 12H5M11 6l-6 6 6 6"/>`, "data-way"),
  camera: svg(`<path d="M4.5 8.5h3l1.5-2.5h6l1.5 2.5h3v10h-15z"/><circle cx="12" cy="13" r="3.2"/>`),
  trash: svg(`<path d="M5.5 7.5h13M10 7.5V5.5h4v2M7 7.5l.8 11h8.4l.8-11"/>`),
  edit: svg(`<path d="M5 19l1-4 9.5-9.5 3 3L9 18z"/><path d="M13.5 7.5l3 3"/>`),
  mic: svg(`<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v2.5"/>`),
  lock: svg(`<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/>`),
  bulb: svg(`<path d="M9 17.5h6M10 20.5h4"/><path d="M8.2 14.5a6 6 0 117.6 0c-.8.6-1.3 1.6-1.3 3h-5c0-1.4-.5-2.4-1.3-3z"/>`),
};

// The brand: ODDO. Three letters alike, and one O that is not: the rare answer, in the world's colour.
export const LOGO = `<svg class="logo" viewBox="0 0 392 100" role="img" aria-label="ODDO أودو"><circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" stroke-width="22"/><path d="M123 11h19a39 39 0 0 1 0 78h-19z" fill="none" stroke="currentColor" stroke-width="22" stroke-linejoin="round"/><path d="M215 11h19a39 39 0 0 1 0 78h-19z" fill="none" stroke="currentColor" stroke-width="22" stroke-linejoin="round"/><circle cx="342" cy="50" r="50" fill="var(--accent)"/><path d="M318 38a28 28 0 0 1 20-17" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="7" stroke-linecap="round"/></svg>`;
