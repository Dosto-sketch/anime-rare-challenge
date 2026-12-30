// ---------- The player's profile: a name and a picture, kept on this device ----------
// No accounts and no server: the profile lives in localStorage. Online, the name and the small picture
// travel inside the room's encrypted messages, so the other players see them on the posters.

import { keepName, tr, isEn } from "./lang.js";
const KEY = "rare-profile-v1";
export const NAME_MAX = 18;
export const PIC_SIZE = 160;          // px, square
export const PIC_MAX = 24000;         // characters of data URL we accept from anyone

function load() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "{}");
    keepName(cleanName(p.name)); return { name: cleanName(p.name), pic: cleanPic(p.pic) };
  } catch { return { name: "", pic: "" }; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch {} }

export const cleanName = s => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
// Only small inline JPEG/WebP/PNG pictures: never a link to somewhere else.
export const cleanPic = s => typeof s === "string" && s.length <= PIC_MAX && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(s) ? s : "";

let me = load();   // after the cleaners above: load() uses them

export const profile = () => ({ ...me });
export function setName(name) { me.name = cleanName(name); keepName(me.name); save(); }
export function setPic(pic) { me.pic = cleanPic(pic); save(); }

// A picked file → a square, small JPEG data URL (centre crop). Rejects files that aren't images.
export async function picFromFile(file) {
  if (!file || !/^image\//.test(file.type)) throw new Error("not an image");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const c = document.createElement("canvas");
    c.width = c.height = PIC_SIZE;
    c.getContext("2d").drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, PIC_SIZE, PIC_SIZE);
    for (const q of [0.82, 0.7, 0.55, 0.4]) {
      const out = c.toDataURL("image/jpeg", q);
      if (out.length <= PIC_MAX) return out;
    }
    throw new Error("too big");
  } finally { URL.revokeObjectURL(url); }
}

export const initial = name => [...tr(String(name).trim())][0] || (isEn() ? "?" : "؟");
