// The front page's own work: how many are you, a friend's code, today's challenge, the phone's back button; and answers the bank does not have.
import { test, expect } from "@playwright/test";
import { openGame, openMode, watchErrors } from "./helpers.mjs";

test("how many are you: games that fit come first, the choice is kept, and alone means alone", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.click('.many [data-n="2"]');
  await expect(page.locator(".gt[data-off]")).toHaveCount(6); // they need three
  expect(await page.locator(".gt").evaluateAll(l => l.slice(-6).map(x => x.dataset.k).sort())).toEqual(["herd", "mafia", "most", "mute", "out", "taboo"]);
  await page.click('.many [data-n="1"]');
  await expect(page.locator(".gt:not([data-off])")).toHaveCount(8); await expect(page.locator("#st-jam")).toHaveCount(0);
  await page.reload(); await expect(page.locator('.many [data-n="1"]')).toHaveAttribute("aria-pressed", "true");
  await openMode(page, "fame"); await page.click(".door[data-cat=food]"); await page.locator(".door[data-id]").first().click();
  await expect(page.locator("#where [data-v=solo]")).toHaveAttribute("aria-pressed", "true");
  await page.click("#go"); await expect(page.locator(".vs")).toHaveCount(2);
  page.once("dialog", d => d.accept()); await page.click("#nav-back"); await page.waitForTimeout(200);
  await page.goto("/"); await expect(page.locator("#st-again")).toContainText("نفس آخر مرة"); await page.click("#st-again"); await expect(page.locator("#go")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a friend's code: a wrong one is explained, a right one leads to the door", async ({ page }) => {
  await page.goto("/");
  await page.click("#q-join button"); await expect(page.locator("#q-msg")).toContainText("اكتب الرمز");
  await page.fill("#q-code", "AB"); await page.click("#q-join button"); await expect(page.locator("#q-msg")).toContainText("6 حروف");
  await page.fill("#q-code", "abc 234"); await page.click("#q-join button"); await expect(page.locator("#code")).toHaveValue("ABC234");
});

test("today's challenge: five questions, one go a day, goes on after a refresh, and the front knows", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/"); await page.click("#q-today");
  const first = await page.locator("h1.ask").textContent();
  await page.fill("#say", "زقنبوطية"); await page.keyboard.press("Enter"); await expect(page.locator("#msg")).toContainText("محاولتين");
  await page.click("#claim"); await expect(page.locator("#msg")).toContainText("رجعت لك المحاولة"); await expect(page.locator("#claim")).toBeHidden();
  await page.click("#skip"); await expect(page.locator(".who-was li")).toHaveCount(4); await page.click("#next");
  const second = await page.locator("h1.ask").textContent(); expect(second).not.toBe(first);
  await page.goto("/#today"); await page.reload(); await expect(page.locator("h1.ask")).toHaveText(second);
  for (let i = 0; i < 4; i++) { await page.click("#skip"); await page.click("#next"); }
  await expect(page.locator(".today__n b")).toHaveText("0"); await expect(page.locator("#left")).toContainText("التحدي الجاي بعد");
  await page.click("#home"); await expect(page.locator("#q-today")).toContainText("جبت 0 من 500");
  await page.click("#q-today"); await expect(page.locator(".today__n")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the phone's back button goes one screen back and does not leave a game unasked", async ({ page }) => {
  await page.goto("/"); await openGame(page, "op"); await expect(page.locator("#m-on")).toBeVisible();
  await page.goBack(); await expect(page.locator(".game-card").first()).toBeVisible();
  await page.goBack(); await expect(page.locator(".door[data-cat=anime]")).toBeVisible();
  await page.goBack(); await expect(page.locator(".launch")).toBeVisible(); await page.waitForTimeout(400);
  await openMode(page, "rare"); await page.click("#hub-play"); await expect(page.locator("#ans")).toBeVisible();
  let asked = 0; page.on("dialog", d => { asked++; asked === 1 ? d.dismiss() : d.accept(); });
  await page.goBack(); await page.waitForTimeout(300); expect(asked).toBe(1); await expect(page.locator("#ans")).toBeVisible();
  await page.goBack(); await expect(page.locator("#ans")).toHaveCount(0); expect(asked).toBe(2);
});

test("sure it is right: alone the try comes back once; with friends their word counts", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/"); await openMode(page, "rare"); await page.click("#hub-play");
  await page.fill("#ans", "زقنبوطية"); await page.keyboard.press("Enter"); await expect(page.locator(".strikes .x")).toHaveCount(1);
  await page.click("#claim"); await expect(page.locator(".strikes .x")).toHaveCount(0); await expect(page.locator("#claim")).toBeHidden();
  await page.fill("#ans", "قشطمبور"); await page.keyboard.press("Enter"); await expect(page.locator(".strikes .x")).toHaveCount(1); await expect(page.locator("#claim")).toBeHidden();
  page.on("dialog", d => d.accept());
  await page.goto("/"); await openMode(page, "bomb"); await page.click(".door[data-cat=food]"); await page.locator(".door[data-id]").first().click(); await page.click("#where [data-v=one]"); await page.click("#go");
  await page.fill("#say", "زقنبوطية"); await page.keyboard.press("Enter"); await page.click('[data-a="agree"]');
  await expect(page.locator(".said")).toContainText("زقنبوطية");
  expect(errors).toEqual([]);
});

test("something that would not load says so", async ({ browser }) => {
  const page = await (await browser.newContext({ serviceWorkers: "block" })).newPage();
  await page.goto("/"); await page.route("**/js/fame.js*", r => r.abort());
  await openMode(page, "fame"); await page.click(".door[data-cat=food]"); await page.locator(".door[data-id]").first().click(); await page.click("#where [data-v=one]"); await page.click("#go");
  await expect(page.locator("#oops")).toBeVisible();
});
