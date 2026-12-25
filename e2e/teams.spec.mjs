import { test, expect } from "@playwright/test";
import { pointsOf, ptsOf, question, rarest, watchErrors, openGame, openMode } from "./helpers.mjs";

test("a team game with 9 questions per work: chosen before the start, and kept after a reload", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await openMode(page, "rare");
  await page.locator("#hub-teams").click();
  await expect(page.locator("[data-per='3']")).toHaveAttribute("aria-pressed", "true");
  await page.locator("[data-per='9']").click();
  await expect(page.locator("#tm-per")).toHaveText("9");
  await page.locator("#tm-go").click();
  await expect(page.locator("button.tm-cell")).toHaveCount(36);
  await page.reload();
  await openMode(page, "rare");
  await page.locator("#hub-teams").click();
  await page.locator("#tm-resume").click();
  await expect(page.locator("button.tm-cell")).toHaveCount(36);
  await expect(page.locator(".tm-board")).toHaveAttribute("data-per", "9");
  expect(errors).toEqual([]);
});

// Team mode: board, a doubled rare answer, a lock, a miss handed over as a steal, a reload, the final order.
test("a team game: double, lock, steal, resume after a reload, final standings", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await openMode(page, "rare");
  await page.locator("#hub-teams").click();
  await page.locator(".tm-count .seg[data-n='3']").click();
  await page.locator(".tm-name input").first().fill("الأبطال");
  await page.locator("#tm-timer").uncheck();
  await page.locator("#tm-go").click();
  await expect(page.locator(".tm-board .tm-col")).toHaveCount(4);
  await expect(page.locator("button.tm-cell")).toHaveCount(12);

  const row = i => page.locator(`#hud .lb-row[data-id=t${i}]`), pill = i => row(i).locator("b");
  const first = await page.locator("#hud .lb-row.on").evaluate(el => +el.dataset.id.slice(1));
  // 1. the starting team doubles and gives the rarest answer
  await page.locator("button.tm-cell").first().click();
  const Q1 = question(await page.locator(".qtext").innerText());
  await page.locator("#h-double").click();
  await page.locator("#ans").fill(rarest(Q1)[0]); await page.locator("#ans").press("Enter");
  await expect(page.locator(".result-banner.ok .pts")).toHaveText(`+${(ptsOf(Q1, rarest(Q1))) * 2}`);
  await expect(pill(first)).toHaveText(String((ptsOf(Q1, rarest(Q1))) * 2));
  await page.locator("#tm-next").click();

  // 2. the next team locks the starting team, then misses: the team after it steals for half
  const second = (first + 1) % 3, third = (first + 2) % 3;
  await page.locator("button.tm-cell").first().click();
  const Q2 = question(await page.locator(".qtext").innerText());
  await page.locator("#h-lock").click();
  await page.locator(`#tm-targets button[data-i='${first}']`).click();
  for (const w of ["ززز", "ققق", "ككك"]) { await page.locator("#ans").fill(w); await page.locator("#ans").press("Enter"); }
  await page.locator("#tm-steal").click();
  await expect(page.locator(".tm-helpers")).toHaveCount(0); // no helpers on a steal
  await page.locator("#ans").fill(rarest(Q2)[0]); await page.locator("#ans").press("Enter");
  await expect(page.locator(".result-banner.ok .pts")).toHaveText(`+${Math.round((ptsOf(Q2, rarest(Q2))) / 2)}`);
  await expect(pill(third)).toHaveText(String(Math.round((ptsOf(Q2, rarest(Q2))) / 2)));
  await expect(pill(second)).toHaveText("0");
  await page.locator("#tm-next").click();
  await expect(page.locator(".tm-cell.done")).toHaveCount(2);

  // the game survives a reload
  await page.reload();
  await openMode(page, "rare");
  await page.locator("#hub-teams").click();
  await page.locator("#tm-resume").click();
  await expect(page.locator(".tm-cell.done")).toHaveCount(2);

  // 3. the third team skips, the starting team does not steal it either; then it is the starting team's
  //    own turn, with the common answers locked
  await expect(row(third)).toHaveClass(/\bon\b/);
  await page.locator("button.tm-cell").first().click();
  await page.locator("#skip").click();
  await page.locator("#tm-steal").click();
  await page.locator("#skip").click();
  await page.locator("#tm-next").click();
  await expect(row(first)).toHaveClass(/\bon\b/);
  await expect(page.locator(".tm-warn")).toBeVisible();
  // the leaderboard is in score order
  const scores = (await page.locator("#hud .lb-row b").allInnerTexts()).map(Number);
  expect(scores).toEqual([...scores].sort((a, b) => b - a));
  const leader = (await row(first).locator(".lb-name").evaluate(el => el.firstChild.textContent)).trim();
  page.on("dialog", d => d.accept());
  await page.locator("#tm-end").click();
  await expect(page.locator(".tm-rank li")).toHaveCount(3);
  await expect(page.locator(".tm-rank li.first .nm")).toHaveText(leader);
  await expect(page.locator(".champ-name")).toHaveText(leader);
  await expect(page.locator(".roast")).toHaveCSS("opacity", "1");
  expect(errors).toEqual([]);
});

// The same-word game on the board: two members write in turn on one device, the first word hidden.
test("a team game with the same-word game: a match scores 100, a doubled one 200, a mismatch 0 and no steal", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await openMode(page, "rare");
  await page.locator("#hub-teams").click();
  while (await page.locator(".tm-work[aria-pressed=true]").count() > 2) await page.locator(".tm-work[aria-pressed=true]").first().click();
  await page.locator(".tm-work[data-id=sync]").click();
  await expect(page.locator("#tm-msg")).toContainText("عضوين");
  await page.locator("#tm-go").click();
  const cell = () => page.locator(".tm-col").nth(2).locator("button.tm-cell").first();
  await expect(cell()).toContainText("100");
  const on = () => page.locator("#hud .lb-row.on").evaluate(el => el.dataset.id), score = id => page.locator(`#hud .lb-row[data-id=${id}] b`);
  const first = await on();
  await cell().click();
  await page.locator("#h-double").click();
  await expect(page.locator("#ans")).toHaveClass(/veil/);
  await page.fill("#ans", "كتاب"); await page.press("#ans", "Enter");
  await expect(page.locator(".pair-steps i.in")).toHaveCount(1);
  await expect(page.locator("#ans")).toHaveValue("");
  await expect(page.locator("#app")).not.toContainText("كتاب"); // the second member can't read it
  await page.fill("#ans", "الكتاب"); await page.press("#ans", "Enter");
  await expect(page.locator(".sync-verdict.hit")).toContainText("+200");
  await expect(score(first)).toHaveText("200");
  await page.click("#tm-next");
  const second = await on(); expect(second).not.toBe(first);
  await cell().click();
  for (const w of ["قلم", "سيارة"]) { await page.fill("#ans", w); await page.press("#ans", "Enter"); }
  await expect(page.locator(".sync-verdict.miss")).toContainText("+0");
  await expect(page.locator("#tm-steal")).toHaveCount(0);
  await expect(page.locator(".sync-groups")).toContainText("سيارة");
  await page.click("#tm-next");
  expect(await on()).toBe(first);
  expect(errors).toEqual([]);
});

test("the same-word game in teams from its own page: words come in turn, no board, a winner at the end", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await openGame(page, "sync");
  await page.locator("#m-solo").click();
  await expect(page.locator("#go")).toContainText("الفرق");
  await page.locator("#tmr").uncheck();
  await page.locator("#go").click();
  await page.locator(".tm-name input").first().fill("الأبطال");
  await page.locator("[data-r='3']").click();
  await expect(page.locator("#tm-timer")).not.toBeChecked(); // the choice on the game's page carries over
  await page.locator("#tm-go").click();
  for (let i = 0; i < 6; i++) {
    await expect(page.locator(".sync-word")).toBeVisible();
    await expect(page.locator(".tm-board")).toHaveCount(0);
    const words = i === 0 ? ["كتاب", "كتاب"] : ["قلم", "سيارة"];
    for (const w of words) { await page.fill("#ans", w); await page.press("#ans", "Enter"); }
    await expect(page.locator(".sync-verdict")).toContainText(i === 0 ? "+100" : "+0");
    await page.click("#tm-next");
  }
  await expect(page.locator(".tm-rank li")).toHaveCount(2);
  await expect(page.locator(".tm-rank li.first b")).toHaveText("100");
  await expect(page.locator("#tm-again")).toContainText("جولة جديدة");
  await page.locator("#tm-again").click();
  await expect(page.locator(".tm-name input").first()).toHaveValue("الأبطال");
  await page.locator("#nav-back").click();
  await expect(page.locator("#go")).toBeVisible(); // back to the game's own page
  expect(errors).toEqual([]);
});
