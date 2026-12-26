// The front, and the group games: one phone passed around, and a real online room (public relays; SKIP_ONLINE=1 skips it).
import { test, expect } from "@playwright/test";
import { openMode, watchErrors } from "./helpers.mjs";

globalThis.addEventListener ||= () => {}; globalThis.document ||= { addEventListener() {} };
const { themesIn } = await import("../js/table.js");
const KINDS = ["rare", "mafia", "out", "who", "bomb", "fib", "bid", "draw", "fame", "pic", "quiz", "mute", "taboo", "order", "num", "emoji", "link", "most", "herd", "dare"];

for (const [width, height] of [[390, 844], [834, 1112], [1440, 900]]) test(`the front at ${width}: all twenty games, each opens its own page in its own colour`, async ({ page }) => {
  const errors = watchErrors(page);
  test.setTimeout(90_000);
  await page.setViewportSize({ width, height });
  await page.goto("/");
  await expect(page.locator(".gt")).toHaveCount(KINDS.length);
  await expect(page.locator("#st-play")).toBeInViewport();
  for (const k of KINDS) {
    await page.locator(`.gt[data-k=${k}]`).click();
    await expect(page.locator("body")).toHaveAttribute("data-mode", k);
    await expect(page.locator(".steps li").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), k).toBeLessThanOrEqual(0);
    await page.locator("#nav-back").click();
    await expect(page.locator(".stage")).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("drawing on one phone: the word is hidden from the others and shows only while the drawer holds the button", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await openMode(page, "draw");
  await page.locator(".door").first().click();
  await page.locator("#where [data-v=one]").click();
  await page.locator("#go").click();
  await page.locator("#mine").click();
  const word = await page.locator(".pick").first().textContent();
  await page.locator(".pick").first().click();
  await expect(page.locator(".pad canvas")).toBeVisible();
  await expect(page.locator("#app")).not.toContainText(word);
  await page.locator("#peek").hover(); await page.mouse.down();
  await expect(page.locator("#peek")).toHaveText(word);
  await page.mouse.up();
  await expect(page.locator("#app")).not.toContainText(word);
  await page.locator(".pick").first().click();
  await expect(page.locator("#app")).toContainText(word);
  expect(errors).toEqual([]);
});

test("a gathering on one phone: names once, a game to its end, and the points stay for the next game", async ({ page }) => {
  test.setTimeout(110_000); // two whole games
  const errors = watchErrors(page);
  await page.goto("/");
  await page.locator("#st-jam").click();
  await page.locator("#where [data-v=one]").click();
  await page.locator("#names input").nth(0).fill("سعد"); await page.locator("#names input").nth(1).fill("نورة");
  await page.locator("#go").click();
  await expect(page.locator(".kd")).toHaveCount(KINDS.length); // every game is on offer, not only rarity
  await expect(page.locator(".kd[data-k=mafia]")).toBeDisabled(); // two players are too few for it
  await expect(page.locator(".plan #go")).toBeDisabled(); // nothing chosen yet
  for (const k of ["pic", "fame"]) await page.locator(`.kd[data-k=${k}]`).click();
  await page.locator(".th[data-c=anime]").click(); await page.locator("#count [data-v='3']").click();
  await expect(page.locator(".plan__go .hint")).toContainText("راح يجيكم من: أنميات كلها"); // what was chosen is said out loud
  await page.locator(".plan #go").click();
  const playOut = () => expect(async () => {
    if (await page.locator("#other").count()) return;
    const b = page.locator(".pick:not([disabled]), .vs:not([disabled]), #next:not([disabled])").first();
    await b.click({ timeout: 500 }); expect(await page.locator("#other").count()).toBe(1);
  }).toPass({ timeout: 45_000, intervals: [100] });
  await expect(page.locator(".plan__go .hint")).toHaveCount(0);
  await playOut();
  await expect(page.locator(".paper h3")).toHaveText("بعد اللعبة 1 من 3");
  await expect(page.locator("#again")).toContainText(/الجاية(من قريب|مين الأشهر؟)/); // the two take turns
  await page.locator("#again").click(); await expect(page.locator("#other")).toHaveCount(0);
  await playOut(); await page.locator("#other").click(); // change the games halfway: the points stay
  await expect(page.locator(".kd").first()).toBeVisible();
  expect((await page.locator(".seats li span").allTextContents()).reduce((a, x) => a + +x, 0)).toBeGreaterThan(0);
  await expect(page.locator(".kd[data-k=fame]")).toHaveAttribute("aria-pressed", "true"); // the choice is remembered
  await expect(page.locator(".seats li")).toHaveCount(2);
  await expect(page.locator(".seats")).toContainText("سعد");
  expect(errors).toEqual([]);
});

test("online room: a guest joins by link, both play a game to the end, and the host leaving is told", async ({ browser }) => {
  test.skip(!!process.env.SKIP_ONLINE, "online test skipped");
  const [host, guest] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()));
  const errors = [host, guest].map(watchErrors);
  await host.goto("/");
  await host.locator("#st-jam").click();
  await host.locator("#where [data-v=net]").click();
  await host.fill("#my", "سعد"); await host.locator("#go").click();
  const code = (await host.locator(".room-code b").textContent({ timeout: 30_000 })).trim();
  await guest.goto(`/#j=${code}`);
  await guest.locator("#where [data-v=net]").click();
  await guest.fill("#my", "نورة"); await guest.locator("#join button").click();
  await expect(host.locator(".seats")).toContainText("نورة", { timeout: 30_000 });
  await host.locator(".kd[data-k=fame]").click(); await host.locator(".th[data-c=food]").click();
  await expect(guest.locator(".lounge .lead")).toContainText("المضيف يختار");
  await host.locator("#go").click();
  for (let i = 0; i < 10; i++) {
    for (const p of [host, guest]) await p.locator(".vs:not([disabled])").first().click({ timeout: 15_000 });
    await host.locator("#next").click({ timeout: 15_000 });
  }
  for (const p of [host, guest]) await expect(p.locator(".seats li")).toHaveCount(2, { timeout: 15_000 });
  host.on("dialog", d => d.accept());
  await host.locator("#nav-back").click();
  await expect(guest.locator(".jam .warn")).toContainText("سكّر", { timeout: 15_000 });
  expect(errors.flat()).toEqual([]);
});

test("every game shows its sections, and the works inside them, with pictures of its own", async ({ page }) => {
  const outside = {}, src = () => page.locator(".door img").evaluateAll(l => l.map(i => i.getAttribute("src")));
  for (const k of ["rare", "out", "who", "bomb", "bid", "fame", "pic"]) {
    await page.goto("/");
    await openMode(page, k);
    outside[k] = await src();
    if (["rare", "pic"].includes(k)) continue;
    await page.click(".door[data-cat=anime]");
    await expect(page.locator(".sec-top h1")).toHaveText("أنميات");
    await expect(page.locator(".door[data-id]")).toHaveCount(themesIn(k, "anime").length);
    outside[k + " inside"] = [(await src())[0]];
    expect(await page.locator(".door img").first().evaluate(async i => { await i.decode(); return i.naturalWidth; })).toBeGreaterThan(1000);
  }
  const all = Object.values(outside).flat().filter(x => !/cat\/(old|mystery|survive|ours|daily|islam|general)\./.test(x)); // these five show one picture in every game
  expect(all.filter((s, i) => all.indexOf(s) !== i)).toEqual([]);
});

test("a section's picture is shown whole, and a section with one theme opens it at once", async ({ page }) => {
  await page.goto("/"); await openMode(page, "out");
  await page.click(".door[data-cat=sports]");
  const img = page.locator(".sec-top img"); await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate(i => i.naturalWidth && Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight))).toBeLessThan(0.03);
  await page.click("#to-cats");
  for (const [cat, name] of [["cars", "عالم السيارات"], ["travel", "سفر ومطارات"]]) {
    await page.click(`.door[data-cat=${cat}]`);
    await expect(page.locator("h1, h2").filter({ hasText: name }).first()).toBeVisible();
    await page.click("#p-back"); // back to the sections, not in a circle
    await expect(page.locator(".door[data-cat=anime]")).toBeVisible();
  }
});

test("who is more famous, alone: the numbers behind the answer are shown, and the bigger one leads", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/"); await openMode(page, "fame"); await page.click(".door[data-cat=food]"); await page.click(".door[data-id]"); await page.click("#where [data-v=solo]"); await page.click("#go");
  await page.locator(".vs").first().click(); const n = await page.locator(".vs-pct").allTextContents();
  expect(n.length).toBe(2); expect(n.join(" ")).toMatch(/\d.*\d/); expect(n.join(" ")).not.toContain("%"); await expect(page.locator(".vs.more")).toHaveCount(1); expect(errors).toEqual([]);
});
test("a gathering that chose one work plays only that work", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/"); await page.click("#st-jam"); await page.click("#where [data-v=one]"); await page.click("#go");
  for (const k of ["fame", "bomb", "bid", "pic"]) await page.click(`.kd[data-k=${k}]`);
  await page.click(".th[data-c=anime]"); await page.click(".chipb[data-w=op]");
  await expect(page.locator(".plan__go .hint")).toContainText("راح يجيكم من: ون بيس."); await expect(page.locator(".plan__go .hint")).toContainText("من قريب");
  await page.click(".plan #go"); await expect(page.locator("body")).toHaveAttribute("data-game", "op");
  expect(errors).toEqual([]);
});
