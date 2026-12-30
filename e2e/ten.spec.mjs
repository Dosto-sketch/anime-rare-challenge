// The ten games of 26 December, played with fingers on a phone: from the front to the result.
import { test, expect } from "@playwright/test";
import { openMode, watchErrors } from "./helpers.mjs";
test.use({ viewport: { width: 390, height: 844 } });
async function start(page, kind, where) {
  await page.goto("/"); await openMode(page, kind); await page.locator(".door").first().click();
  if (await page.locator(`#where [data-v=${where}]`).count()) await page.click(`#where [data-v=${where}]`);
  await page.click("#go"); await page.locator("#go").waitFor({ state: "detached" }); await page.waitForTimeout(300); if (await page.locator("#mine").count()) await page.click("#mine");
}
const fits = page => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
// One tap towards the end, whatever the screen asks for.
const tap = page => page.evaluate(() => {
  const $ = s => document.querySelector(s), go = $("#next:not([disabled])") || $("#mine") || $("[data-a=ok]"); if (go) return go.click();
  const say = $("#say"); if (say) { say.value = "7"; say.dispatchEvent(new Event("input", { bubbles: true })); return say.closest("form") ? say.closest("form").requestSubmit() : say.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); }
  const sort = [...document.querySelectorAll("#sort button")]; if (sort.length) { sort.forEach(b => b.getAttribute("aria-pressed") !== "true" && b.click()); return $("#s-ok")?.click(); }
  $(".vs:not([disabled]), .pick:not([disabled])")?.click();
});
for (const [kind, where] of [["quiz", "solo"], ["order", "solo"], ["num", "solo"], ["emoji", "solo"], ["link", "solo"], ["most", "one"], ["herd", "one"], ["dare", "one"]]) test(`${kind}: from the front to the result`, async ({ page }) => {
  const errors = watchErrors(page); await start(page, kind, where);
  await expect(page.locator(".in-pic.at-play, body[data-game]").first()).toBeAttached(); // a picture, or the world of a work
  await expect(async () => { expect(await fits(page)).toBeLessThanOrEqual(0); if (!await page.locator("#other, #again").count()) await tap(page); expect(await page.locator("#other, #again").count()).toBeGreaterThan(0); }).toPass({ timeout: 40_000, intervals: [60] });
  expect(errors).toEqual([]);
});
for (const kind of ["mute", "taboo"]) test(`${kind}: the word shows, and whoever knew it brings the next one`, async ({ page }) => {
  const errors = watchErrors(page); await start(page, kind, "one"); await page.click("[data-a=ok]");
  const word = await page.locator(".paper h1").textContent(); expect(word.length).toBeGreaterThan(1);
  if (kind === "taboo") await expect(page.locator(".ban li")).toHaveCount(5);
  await page.locator(".pick").first().click(); await expect(page.locator(".paper h1")).not.toHaveText(word);
  expect(await fits(page)).toBeLessThanOrEqual(0); expect(errors).toEqual([]);
});
