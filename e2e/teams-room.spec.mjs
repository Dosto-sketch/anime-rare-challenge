// A jam with a device per team, through the real public relays, so it needs internet. Skip with SKIP_ONLINE=1.
import { test, expect } from "@playwright/test";
import { pointsOf, ptsOf, question, rarest, commonest, watchErrors } from "./helpers.mjs";

test.skip(!!process.env.SKIP_ONLINE, "online test skipped");

test("jam room: a screen and two team phones; only the team on turn can act; a taken answer scores 0", async ({ browser }) => {
  test.setTimeout(180_000);
  const [tv, a, b] = await Promise.all([0, 1, 2].map(async () => (await browser.newContext()).newPage()));
  const errors = [tv, a, b].map(watchErrors);

  // the screen opens the room and plays for no team
  await tv.goto("/");
  await tv.locator("#hub-teams").click();
  await tv.locator(".tm-mode .seg[data-mode='room']").click();
  await tv.locator("#tm-timer").uncheck();
  await tv.locator("#tm-go").click();
  const code = (await tv.locator(".code").textContent({ timeout: 30_000 })).trim();
  expect(code).toMatch(/^[A-Z0-9]{6}$/);
  await expect(tv.locator("#tm-start")).toBeDisabled();

  // each phone joins with the link and picks its team
  for (const [p, i] of [[a, 0], [b, 1]]) {
    await p.goto(`/#tj=${code}`);
    await p.locator(`[data-team='${i}']`).click({ timeout: 30_000 });
    await expect(p.locator(".tag-me")).toBeVisible();
  }
  await expect(tv.locator(".tm-teams .dev")).toHaveCount(2, { timeout: 20_000 });
  await tv.locator("#tm-start").click();
  for (const p of [tv, a, b]) await expect(p.locator(".tm-board")).toBeVisible({ timeout: 20_000 });

  const turn = await tv.locator("#hud .pill.team.me").evaluate(el => [...el.parentNode.children].indexOf(el));
  const phone = i => (i === 0 ? a : b), first = phone(turn), second = phone(1 - turn);
  // not your turn: the board is shown but locked; the screen can't pick either
  await expect(second.locator("button.tm-cell").first()).toBeDisabled();
  await expect(tv.locator("button.tm-cell").first()).toBeDisabled();

  // 1. the first team locks the other team, then gives the rarest answer
  await first.locator("button.tm-cell").first().click();
  await expect(second.locator(".qtext")).toBeVisible({ timeout: 20_000 });
  await expect(second.locator("#ans")).toHaveCount(0);
  const Q1 = question(await tv.locator(".qtext").innerText({ timeout: 20_000 }));
  await first.locator("#h-lock").click();
  await first.locator(`#tm-targets button[data-i='${1 - turn}']`).click();
  await expect(tv.locator(".host")).toContainText("قفّلوا", { timeout: 20_000 });
  await first.locator("#ans").fill(rarest(Q1)[0]); await first.locator("#ans").press("Enter");
  await expect(tv.locator(".result-banner.ok .pts")).toHaveText(`+${ptsOf(Q1, rarest(Q1))}`, { timeout: 20_000 });
  await expect(second.locator(".result-banner.ok .pts")).toHaveText(`+${ptsOf(Q1, rarest(Q1))}`, { timeout: 20_000 });
  await first.locator("#tm-next").click();

  // 2. the locked team gives the most common answer: 0, and the first team may steal
  await expect(second.locator("button.tm-cell:not([disabled])").first()).toBeVisible({ timeout: 20_000 });
  await second.locator("button.tm-cell:not([disabled])").first().click();
  const Q2 = question(await tv.locator(".qtext").innerText({ timeout: 20_000 }));
  await expect(second.locator(".tm-warn")).toBeVisible();
  // the locked answer is an X, shown on every device; two wrong ones use up the tries
  await second.locator("#ans").fill(commonest(Q2)[0]); await second.locator("#ans").press("Enter");
  await expect(tv.locator(".strikes i.x")).toHaveCount(1, { timeout: 20_000 });
  await expect(tv.locator(".tm-tried")).toContainText(commonest(Q2)[0]);
  for (const [n, w] of ["ززز", "ققق"].entries()) {
    await second.locator("#ans").fill(w); await second.locator("#ans").press("Enter");
    if (n === 0) await expect(second.locator(".strikes i.x")).toHaveCount(2, { timeout: 20_000 });
  }
  await expect(tv.locator(".result-banner .pts")).toHaveText("+0", { timeout: 20_000 });
  await first.locator("#tm-steal").click({ timeout: 20_000 });

  // 3. the same answer from the stealing team doesn't count
  await first.locator("#ans").fill(commonest(Q2)[0]); await first.locator("#ans").press("Enter");
  await expect(tv.locator(".result-banner .sub")).toContainText("مأخوذة", { timeout: 20_000 });
  await expect(tv.locator(".result-banner .pts")).toHaveText("+0");

  // the screen ends the jam; every device shows the same order
  await tv.locator("#tm-next").click();
  tv.on("dialog", d => d.accept());
  await tv.locator("#tm-end").click({ timeout: 20_000 });
  for (const p of [tv, a, b]) await expect(p.locator(".tm-rank li")).toHaveCount(2, { timeout: 20_000 });
  await expect(a.locator(".tm-rank li.first .nm")).toHaveText(await tv.locator(".tm-rank li.first .nm").innerText());
  for (const e of errors) expect(e).toEqual([]);
});
