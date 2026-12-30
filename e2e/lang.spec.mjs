// English on one device: everything it shows, and in a room each player keeps their own language.
import { test, expect } from "@playwright/test";
import { openGame, question, watchErrors, GAMES } from "./helpers.mjs";

const AR = /[\u0600-\u06ff]/;
const english = page => page.addInitScript(() => localStorage.setItem("oddo-lang", "en"));
// what is still in Arabic on the screen (the button that brings Arabic back is)
const left = page => page.evaluate(() => {
  const o = [], it = document.createTreeWalker(document.body, 4);
  while (it.nextNode()) { const n = it.currentNode; if (/[\u0600-\u06ff]/.test(n.data) && !n.parentElement.closest("script, style, [data-keep]")) o.push(n.data.trim()); }
  for (const e of document.querySelectorAll("[placeholder], [aria-label], [title], [alt]")) for (const k of ["placeholder", "aria-label", "title", "alt"]) if (!e.closest("[data-keep]") && /[\u0600-\u06ff]/.test(e.getAttribute(k) || "")) o.push(`${k}: ${e.getAttribute(k)}`);
  return o;
});
// In English the front shows once its dictionary has arrived.
const open = async (page, id) => { await page.goto("/"); await page.locator(".launch").waitFor(); await openGame(page, id); };
const englishOf = async (id, q) => (await import(`../js/en/q/${id}.js`)).Q[q];

test("the button turns the page to English and back, and the choice is kept", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.locator("#nav-lang").click();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  await expect(page.locator("#st-play")).toContainText("Play");
  expect(await left(page)).toEqual([]);
  await page.reload();
  await expect(page.locator("#st-play")).toContainText("Play");
  await page.locator("#nav-lang").click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("#st-play")).toContainText("العب");
  expect(errors).toEqual([]);
});

for (const id of ["travel", "op"]) test(`rarity alone in English (${id}): the question is English and an English answer counts`, async ({ page }) => {
  const errors = watchErrors(page); await english(page);
  await open(page, id);
  expect(await left(page)).toEqual([]);
  await page.locator("#go").click();
  const shown = (await page.locator(".qtext").textContent()).trim();
  expect(shown).not.toMatch(AR);
  const { Q } = await import(`../js/en/q/${id}.js`), x = GAMES[id].questions.find(x => Q[x.q] === shown), a = x.a[0];
  await page.fill("#ans", a[4] || a[1]); await page.click("#f button[type=submit]");
  await expect(page.locator(".result-banner.ok")).toBeVisible();
  expect(await left(page)).toEqual([]);
  // the language can change in the middle of a question
  await page.locator("#nav-lang").click();
  await expect(page.locator(".result-banner.ok")).toContainText(AR);
  expect(errors).toEqual([]);
});

test("one room, two languages: the host reads Arabic, the guest English, and both answer in their own", async ({ browser }) => {
  test.skip(!!process.env.SKIP_ONLINE, "online test skipped");
  test.setTimeout(120_000);
  const [host, guest] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()));
  const errors = [host, guest].map(watchErrors); await english(guest);
  await open(host, "travel");
  await host.locator("#m-on").click(); await host.locator("#go").click(); await host.fill("#on-name", "سعد"); await host.click("#on-create");
  const code = (await host.locator(".code").textContent({ timeout: 30_000 })).trim();
  await open(guest, "travel");
  await guest.locator("#m-on").click(); await guest.locator("#go").click(); await guest.fill("#on-name", "Sam"); await guest.fill("#on-code", code); await guest.click("#on-join");
  await expect(guest.locator(".plist")).toContainText("سعد", { timeout: 30_000 }); // a name stays as its owner wrote it
  await host.click("#lb-start");
  const q = (await host.locator(".qtext").textContent()).trim(), Q = question(q);
  await expect(guest.locator(".qtext")).toHaveText(await englishOf("travel", q), { timeout: 15_000 });
  const [a, b] = Q.a;
  await guest.fill("#ans", b[4] || b[1]); await guest.click("#f button[type=submit]");
  await host.fill("#ans", a[0]); await host.click("#f button[type=submit]");
  await expect(host.locator(".answers-now")).toContainText(b[0], { timeout: 15_000 });
  await expect(guest.locator(".answers-now")).toContainText(a[4] || a[1], { timeout: 15_000 });
  expect((await left(guest)).filter(x => !x.includes("سعد") && x !== "س")).toEqual([]);
  expect(errors.flat()).toEqual([]);
});

test("a gathering in two languages: the herd counts «cat» and «قطة» as one word", async ({ browser }) => {
  test.skip(!!process.env.SKIP_ONLINE, "online test skipped");
  test.setTimeout(120_000);
  const pages = await Promise.all([0, 1, 2].map(async () => (await browser.newContext()).newPage())), [host, guest, third] = pages;
  const errors = pages.map(watchErrors); await english(guest);
  await host.goto("/"); await host.locator("#st-jam").click(); await host.locator("#where [data-v=net]").click(); await host.fill("#my", "سعد"); await host.locator("#go").click();
  const code = (await host.locator(".room-code b").textContent({ timeout: 30_000 })).trim();
  for (const [p, n] of [[guest, "Sam"], [third, "نورة"]]) { await p.goto(`/#j=${code}`); await p.locator("#where [data-v=net]").click(); await p.fill("#my", n); await p.locator("#join button").click(); await expect(host.locator(".seats")).toContainText(n, { timeout: 30_000 }); }
  await host.locator(".kd[data-k=herd]").click();
  await host.locator(".th[data-c=ours]").click();
  await host.locator("#go").click();
  await guest.locator("#say").waitFor({ timeout: 20_000 });
  expect((await left(guest)).filter(x => !/سعد|نورة/.test(x))).toEqual([]);
  for (const [p, w] of [[guest, "Cat"], [host, "قطة"], [third, "قطة"]]) { await p.fill("#say", w); await p.locator("#sf button").click(); }
  await expect(host.locator("#next")).toBeVisible({ timeout: 15_000 });
  await expect(host.locator("#app")).not.toContainText("Cat"); await expect(host.locator("#app")).toContainText("قطة");
  await expect(guest.locator("#app")).toContainText("Cat"); await expect(guest.locator("#app")).not.toContainText("قطة");
  expect(errors.flat()).toEqual([]);
});
