import { test, expect } from "@playwright/test";
import { decode } from "../js/report.js";
import { h } from "../js/stats.js";
import { openGame, watchErrors, question, openMode } from "./helpers.mjs";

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

test("install as an app: the button opens pictures of the steps for this device", async ({ browser }) => {
  for (const [ua, name, steps] of [
    ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1", "آيفون", 4],
    ["Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36", "أندرويد", 4],
    [undefined, "كمبيوتر", 3],
  ]) {
    const ctx = await browser.newContext(ua ? { userAgent: ua, viewport: { width: 390, height: 844 } } : {});
    const page = await ctx.newPage(), errors = watchErrors(page);
    await page.goto("/");
    await openMode(page, "rare");
    await page.getByRole("button", { name: "تبي تحمله كتطبيق؟" }).click();
    await expect(page.locator("dialog.inst .seg[aria-pressed=true]")).toHaveText(name);
    await expect(page.locator(".inst-steps .shot")).toHaveCount(steps);
    await page.locator("dialog.inst .seg", { hasText: "آيفون" }).click();
    await expect(page.locator(".inst-steps")).toContainText("إضافة إلى الشاشة الرئيسية");
    // the browser's own install prompt, when it comes, gets a button that uses it once
    await page.evaluate(() => { const e = new Event("beforeinstallprompt"); e.prompt = () => { window.__asked = true; }; e.userChoice = Promise.resolve({ outcome: "accepted" }); dispatchEvent(e); });
    await page.locator("#inst-now").click();
    expect(await page.evaluate(() => window.__asked)).toBe(true);
    await expect(page.locator("dialog.inst")).toBeHidden();
    expect(errors).toEqual([]);
    await ctx.close();
  }
});

test("report a missing answer: kept on the device while offline, sent later, readable again", async ({ page }) => {
  const store = new Map(); let down = true;
  await page.addInitScript(() => localStorage.setItem("oddo-stats-dev", "1"));
  await page.route("https://abacus.jasoncameron.dev/**", async route => {
    const url = new URL(route.request().url()), [, op, ns, key] = url.pathname.split("/");
    const headers = { "access-control-allow-origin": "*" };
    if (down && key.startsWith("rep")) return route.abort();
    if (op === "hit") store.set(key, (store.get(key) || 0) + 1);
    if (op === "create") store.set(key, +url.searchParams.get("initializer"));
    expect(ns).toBe(key.startsWith("rep") ? "oddo-quiz-dev" : ns); // tests never touch the real reports
    return store.has(key) ? route.fulfill({ status: op === "create" ? 201 : 200, headers, json: { value: store.get(key) } }) : route.fulfill({ status: 404, headers, json: {} });
  });
  await page.goto("/");
  await openGame(page, "letters");
  await page.locator("#tmr").uncheck();
  await page.locator("#go").click();
  const q = await page.locator(".qtext").textContent();
  for (const w of ["ززز", "ققق", "ككك"]) { await page.fill("#ans", w); await page.click("#f button[type=submit]"); }
  await page.click("#report");
  await expect(page.locator("#report-msg")).toContainText("حفظناها بجهازك");
  down = false;
  await page.reload();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("oddo-reports"))).toBe("[]");
  expect(store.get("rep")).toBe(1);
  const nums = []; while (store.has(`rep-1-${nums.length}`)) nums.push(store.get(`rep-1-${nums.length}`));
  expect(decode(nums)).toEqual({ game: "letters", q: h(question(q).q), texts: ["ززز", "ققق", "ككك"] });
});
