// ---------- The live leaderboard at the top of a game with friends or teams ----------
// Rows are always in score order. When results open, it unfolds: each row shows what it just won and
// whether it climbed, and the rows slide to their new places. While answering, it is one slim line.
import { esc } from "./ui.js";

// rows: [{ id, name, score, gain, pic (html), color, on, mine, tag }]   open: results are showing
export function rankRows(rows) {
  const place = (r, v) => 1 + rows.filter(x => v(x) > v(r)).length; // ties share a place
  const now = r => r.score, was = r => r.score - (r.gain || 0);
  const started = rows.some(r => was(r) > 0); // nobody climbs on the first question: everyone began level
  return rows.map((r, i) => ({ ...r, i, place: place(r, now), move: started ? place(r, was) - place(r, now) : 0 }))
    .sort((a, b) => a.place - b.place || a.i - b.i);
}

const drawn = new WeakMap(); // element -> what it shows
export function drawLeaderboard(el, rows, open = false) {
  const any = rows.some(r => r.score > 0);
  const html = `<ol class="lb${open ? " open" : ""}" aria-label="الترتيب">${rankRows(rows).map(r => `
    <li class="lb-row${r.on ? " on" : ""}${r.mine ? " mine" : ""}${any && r.place === 1 ? " top" : ""}" data-id="${esc(r.id)}"${r.color ? ` style="--team:${r.color}"` : ""}>
      <span class="lb-place">${any ? r.place : "–"}</span>${r.pic || ""}<span class="lb-name">${esc(r.name)}${r.tag ? `<small>${esc(r.tag)}</small>` : ""}<span class="sr">: </span></span><b>${r.score}</b>${open
    ? `<span class="lb-gain${r.gain ? "" : " zero"}">+${r.gain || 0}</span><span class="lb-move ${r.move > 0 ? "up" : r.move < 0 ? "down" : ""}" aria-label="${r.move > 0 ? `طلع ${r.move}` : r.move < 0 ? `نزل ${-r.move}` : "ثابت"}">${r.move > 0 ? "▲" + r.move : r.move < 0 ? "▼" + -r.move : "="}</span>` : ""}
    </li>`).join("")}</ol>`;
  if (drawn.get(el) === html && el.firstElementChild?.matches(".lb")) return; // a room repeats itself every few seconds
  const from = new Map([...el.querySelectorAll(".lb-row")].map(x => [x.dataset.id, x.getBoundingClientRect()]));
  el.innerHTML = html; drawn.set(el, html);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.querySelectorAll(".lb-row").forEach(x => {
    const a = from.get(x.dataset.id), b = x.getBoundingClientRect();
    if (!a || (!(a.left - b.left) && !(a.top - b.top))) return;
    x.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }], { duration: 650, easing: "cubic-bezier(.22, 1, .36, 1)" });
  });
}
