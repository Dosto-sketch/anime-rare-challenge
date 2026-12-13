import { test, expect } from "@playwright/test";
import { pointsOf, ptsOf, GAMES, CATS, openGame, question, twoAnswers, rarest, watchErrors } from "./helpers.mjs";

test("the game list shows every game, with a clean console", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.locator(".cat-tile")).toHaveCount(CATS.length);
  for (const [cat] of CATS) {
    await page.locator(`.cat-tile[data-cat=${cat}]`).click();
    const games = Object.values(GAMES).filter(g => g.cat === cat);
    await expect(page.locator(".game-card")).toHaveCount(games.length);
    for (const g of games) await expect(page.locator(`.game-card[data-id=${g.id}]`)).toContainText(g.name);
    await page.locator("#to-cats").click();
  }
  expect(errors).toEqual([]);
});

test("a whole solo game: several names, a skip, rare answers, final score", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await openGame(page, "op");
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
      await expect(page.locator(".strikes i.x")).toHaveCount(0); // two names: told, not counted
      // three wrong answers: an X each, the third ends the question
      for (const [n, w] of ["ززز", "ققق"].entries()) {
        await page.fill("#ans", w); await page.click("#f button[type=submit]");
        await expect(page.locator(".strikes i.x")).toHaveCount(n + 1);
      }
      await page.fill("#ans", "ققق"); await page.click("#f button[type=submit]");
      await expect(page.locator("#msg")).toContainText("جرّبت هذي قبل");   // the same wrong answer twice: no X
      await expect(page.locator(".strikes i.x")).toHaveCount(2);
      await page.fill("#ans", "ككك"); await page.click("#f button[type=submit]");
      await expect(page.locator(".result-banner.no")).toBeVisible();
      // "my answer is right": the report carries the question and everything that was typed
      await page.evaluate(() => { navigator.share = async d => { window.sharedText = d.text; }; });
      await page.click("#report");
      await expect(page.locator("#report-msg")).toContainText("شكرًا");
      const sent = await page.evaluate(() => window.sharedText);
      for (const part of [Q.q, "ززز", "ققق", "ككك"]) expect(sent).toContain(part);
    } else if (i === 1) {
      await expect(page.locator("#report")).toHaveCount(0);
      await page.click("#skip");
      await expect(page.locator(".result-banner.no")).toContainText("تخطّى");
    } else {
      const a = rarest(Q);
      await page.fill("#ans", a[0]);
      await page.click("#f button[type=submit]");
      await expect(page.locator(".result-banner.ok")).toContainText(a[0]);
      score += pointsOf(a[2], Q.a.map(x => x[2]));
    }
    await expect(page.locator("#hud")).toContainText(`أنت: ${score}`);
    await page.click("#next");
  }
  await expect(page.locator(".result-card")).toContainText(`${score} نقطة`);
  await page.click("#menu");
  await expect(page.locator("#hud")).toContainText(`${score}`); // best score kept
  expect(errors).toEqual([]);
});

const DOT = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

test("a profile: name and picture are kept on this device and land on the winner's poster", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.locator("#nav-me").click();
  await expect(page.locator("#pf-back")).toBeInViewport(); // back is at the top
  await page.locator("#pf-back").click();
  await expect(page.locator(".cat-tile").first()).toBeVisible();
  await page.locator("#nav-me").click();
  await page.fill("#pf-name", "  Luffy   D  ");
  await page.setInputFiles("#pf-file", { name: "me.png", mimeType: "image/png", buffer: DOT });
  await expect(page.locator("#pf-pic img")).toHaveAttribute("src", /^data:image\/jpeg;base64,/);
  await expect(page.locator("#pf-save")).toBeInViewport(); // right under the name: no scrolling to save
  await page.locator("#pf-save").click();
  await expect(page.locator(".cat-tile").first()).toBeVisible();

  await page.reload();
  await expect(page.locator("#nav-me")).toHaveAttribute("title", /Luffy D$/);
  await expect(page.locator("#nav-me img")).toBeVisible();
  await openGame(page, "op");
  await page.locator("#tmr").uncheck();
  await page.locator("#go").click();
  for (let i = 0; i < 9; i++) { await page.click("#skip"); await page.click("#next"); }
  await expect(page.locator(".result-card .d-name")).toHaveText("Luffy D");
  await expect(page.locator(".result-card .d-photo img")).toBeVisible();

  // a picture can be removed again
  await page.locator("#nav-me").click();
  await page.locator("#pf-clear").click();
  await page.locator("#pf-save").click();
  await expect(page.locator("#nav-me img")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("play now: straight into a round, and it remembers the last game", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expect(page.locator("#hub-play")).toBeInViewport(); // the first thing to do, without scrolling
  await expect(page.locator("#hub-play")).toContainText("ون بيس");
  await page.click("#hub-play");
  const Q = question(await page.locator(".qtext").textContent()), a = rarest(Q);
  await page.fill("#ans", a[0]);
  await page.click("#f button[type=submit]");
  const pts = pointsOf(a[2], Q.a.map(x => x[2]));
  await expect(page.locator(".bounty .by-sum")).toContainText(`${pts},000,000`); // the answer's own WANTED poster
  await expect(page.locator(".bounty .pts")).toHaveText(`+${pts}`);
  await expect(page.locator("#hud")).toContainText(`${pts}`);
  await expect(page.locator("#next")).toBeInViewport(); // next stays in reach however long the list is
  await page.goto("/");
  await openGame(page, "aot");
  await page.click("#go");
  await page.goto("/");
  await expect(page.locator("#hub-play")).toContainText(GAMES.aot.name);
  expect(errors).toEqual([]);
});
