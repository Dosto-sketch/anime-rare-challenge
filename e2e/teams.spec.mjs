import { test, expect } from "@playwright/test";
import { pointsOf, ptsOf, question, rarest, watchErrors } from "./helpers.mjs";

// Team mode: board, a doubled rare answer, a lock, a miss handed over as a steal, a reload, the final order.
test("a team game: double, lock, steal, resume after a reload, final standings", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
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
