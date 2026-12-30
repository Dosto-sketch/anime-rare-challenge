import { GAMES, CATS, loadAll } from "../js/games.js";
await loadAll();
import { prepGame } from "../js/match.js";

Object.values(GAMES).forEach(prepGame);
export { GAMES, CATS };

export function question(text) {
  for (const g of Object.values(GAMES)) { const Q = g.questions.find(q => q.q === text.trim()); if (Q) return Q; }
  throw new Error("unknown question: " + text);
}
// two answers that are clearly different people/things
export function twoAnswers(Q) {
  const distinct = Q.a.filter((x, i, all) => all.findIndex(y => y.ent === x.ent) === i);
  return distinct.slice(-2);
}
export { pointsOf } from "../js/rarity.js";
import { pointsOf as _pts } from "../js/rarity.js";
// points of answer a in question Q, as the game counts them (against the question's favourite)
export const ptsOf = (Q, a) => _pts(a[2], Q.a.map(x => x[2]));
export const rarest = Q => Q.a.reduce((m, a) => (a[2] < m[2] ? a : m));
export const commonest = Q => Q.a.reduce((m, a) => (a[2] > m[2] ? a : m));

export function watchErrors(page) {
  const errors = [];
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", e => errors.push(e.message));
  page.on("response", r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  return errors;
}

// The front lists all ten games: a tap opens the game's own page.
export async function openMode(page, k) {
  await page.locator(`.gt[data-k=${k}]`).click();
}
// The rarity game lists categories; a work's card sits inside its category.
export async function openGame(page, id) {
  await page.locator(".launch, .door, .game-card").first().waitFor(); // the page draws itself a moment after it loads
  if (await page.locator(".launch").count()) await openMode(page, "rare");
  await page.locator(`.door[data-cat=${GAMES[id].cat}]`).click();
  await page.locator(`.game-card[data-id=${id}]`).click();
}
