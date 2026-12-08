import { test, expect } from "@playwright/test";
import { GAMES, question, twoAnswers, rarest, watchErrors } from "./helpers.mjs";

test("the game list shows every game, with a clean console", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.locator(".game-card")).toHaveCount(Object.keys(GAMES).length);
  for (const g of Object.values(GAMES)) await expect(page.locator(`.game-card[data-id=${g.id}]`)).toContainText(g.name);
  expect(errors).toEqual([]);
});

test("a whole solo game: several names, a skip, rare answers, final score", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.locator(".game-card[data-id=op]").click();
  await page.locator("#tmr").uncheck();
  await page.locator("#go").click();
  let score = 0;
  for (let i = 0; i < 9; i++) {
    await expect(page.locator(".qnum .eyebrow")).toHaveText(`السؤال ${i + 1} من 9`);
    const Q = question(await page.locator(".qtext").textContent());
    if (i === 0) {
      const [a, b] = twoAnswers(Q);
      await page.fill("#ans", `${a[0]} ${b[0]}`);
      await page.click("#f button[type=submit]");
      await expect(page.locator("#msg")).toContainText("اسم واحد");
      await page.click("#f button[type=submit]"); // send it anyway
      await expect(page.locator(".result-banner.no")).toBeVisible();
    } else if (i === 1) {
      await page.click("#skip");
      await expect(page.locator(".result-banner.no")).toContainText("تخطّى");
    } else {
      const a = rarest(Q);
      await page.fill("#ans", a[0]);
      await page.click("#f button[type=submit]");
      await expect(page.locator(".result-banner.ok")).toContainText(a[0]);
      score += 100 - a[2];
    }
    await expect(page.locator("#hud")).toContainText(`أنت: ${score}`);
    await page.click("#next");
  }
  await expect(page.locator(".result-card")).toContainText(`${score} نقطة`);
  await page.click("#menu");
  await expect(page.locator("#hud")).toContainText(`${score}`); // best score kept
  expect(errors).toEqual([]);
});
