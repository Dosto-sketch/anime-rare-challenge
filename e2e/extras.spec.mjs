import { test, expect } from "@playwright/test";
import { openGame, watchErrors } from "./helpers.mjs";

async function skipRound(page) {
  const asked = [];
  for (let i = 0; i < 9; i++) {
    asked.push((await page.locator(".qtext").textContent()).trim());
    await page.click("#skip"); await page.click("#next");
  }
  await expect(page.locator(".result-card")).toBeVisible();
  return asked;
}

test("a second round asks questions you have not played yet", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await openGame(page, "monster"); // a small bank: 70 questions
  await page.locator("#tmr").uncheck();
  await page.locator("#go").click();
  const first = await skipRound(page);
  await page.click("#again");
  const second = await skipRound(page);
  expect(new Set(first).size).toBe(9);
  expect(second.filter(q => first.includes(q))).toEqual([]);
  const seen = await page.evaluate(() => JSON.parse(localStorage.getItem("oddo-seen-monster")).length);
  expect(seen).toBe(18);
  expect(errors).toEqual([]);
});

test("share my score: the phone's share sheet gets a picture and the link", async ({ page }) => {
  await page.addInitScript(() => {
    window.__shared = null;
    navigator.canShare = d => !!d;
    navigator.share = async d => {
      const f = d.files && d.files[0];
      window.__shared = { text: d.text, url: d.url, type: f?.type, size: f?.size,
        img: f ? await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(f); }) : null };
    };
  });
  const errors = watchErrors(page);
  await page.goto("/");
  await openGame(page, "op");
  await page.locator("#tmr").uncheck();
  await page.locator("#go").click();
  await skipRound(page);
  await page.click("#share");
  await expect.poll(() => page.evaluate(() => window.__shared && window.__shared.type)).toBe("image/png");
  const s = await page.evaluate(() => window.__shared);
  expect(s.text).toContain("ون بيس");
  expect(s.url).toMatch(/^http:\/\/localhost:\d+\/$/);
  expect(s.size).toBeGreaterThan(50_000); // a real picture, not an empty canvas
  if (process.env.SHARE_OUT) (await import("node:fs")).writeFileSync(process.env.SHARE_OUT, Buffer.from(s.img.split(",")[1], "base64"));
  expect(errors).toEqual([]);
});

test("share my score without a share sheet: the picture downloads and the link is copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => { delete Navigator.prototype.share; delete Navigator.prototype.canShare; });
  const errors = watchErrors(page);
  await page.goto("/");
  await openGame(page, "aot");
  await page.locator("#tmr").uncheck();
  await page.locator("#go").click();
  await skipRound(page);
  const dl = page.waitForEvent("download");
  await page.click("#share");
  expect((await dl).suggestedFilename()).toBe("oddo-aot.png");
  await expect(page.locator("#share-msg")).toContainText("نسخنا الرابط");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("هجوم العمالقة");
  expect(errors).toEqual([]);
});
