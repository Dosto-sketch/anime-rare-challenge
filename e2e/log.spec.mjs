import { test, expect } from "@playwright/test";
import { openGame, question, watchErrors, commonest } from "./helpers.mjs";

const C = { name: "ECDH", namedCurve: "P-256" }, s = crypto.subtle, URL_ = "wss://relay.test/mqtt";
const open = async (priv, b) => { const k = await s.deriveKey({ name: "ECDH", public: await s.importKey("raw", b.slice(0, 65), C, false, []) }, priv, { name: "AES-GCM", length: 256 }, false, ["decrypt"]); return JSON.parse(new TextDecoder().decode(await s.decrypt({ name: "AES-GCM", iv: b.slice(65, 77) }, k, b.slice(77)))); };
// One MQTT publish: { topic, id, body }
function publish(b) { let i = 1, len = 0, m = 1; do { len += (b[i] & 127) * m; m *= 128; } while (b[i++] & 128); const n = b[i] << 8 | b[i + 1]; return { topic: b.subarray(i + 2, i + 2 + n).toString(), id: [b[i + 2 + n], b[i + 3 + n]], body: new Uint8Array(b.subarray(i + 4 + n)) }; }

test("an answer leaves the device locked, with readable names inside, and the player is told", async ({ browser }) => {
  const me = await s.generateKey(C, true, ["deriveKey"]), key = Buffer.from(await s.exportKey("raw", me.publicKey)).toString("base64"), got = [], ctx = await browser.newContext({ serviceWorkers: "block" });
  await ctx.addInitScript(t => { try { localStorage.setItem("oddo-log-to", JSON.stringify(t)); localStorage.setItem("rare-profile-v1", JSON.stringify({ name: "سعد", pic: "" })); } catch {} }, { url: URL_, topic: "t/x", key });
  await ctx.routeWebSocket(URL_, ws => ws.onMessage(m => { const b = Buffer.from(m); if (b[0] === 0x10) return ws.send(Buffer.from([0x20, 2, 0, 0])); if (b[0] !== 0x33) return; const p = publish(b); got.push(p); ws.send(Buffer.from([0x40, 2, ...p.id])); }));
  const page = await ctx.newPage(), errors = watchErrors(page);
  await page.goto("/"); await openGame(page, "op"); await expect(page.locator(".own-note")).toBeVisible(); await page.locator("#go").click();
  const Q = question(await page.locator(".qtext").textContent()), a = commonest(Q)[0].split(" / ")[0];
  await page.fill("#ans", a); await page.click("#f button[type=submit]");
  await expect.poll(() => got.length, { timeout: 20_000 }).toBe(1);
  expect(got[0].topic).toMatch(/^t\/x\/[A-Z2-9]{12}\/0$/); expect(Buffer.from(got[0].body).includes("سعد")).toBe(false);
  const { l } = await open(me.privateKey, got[0].body), x = l[0]; expect(l.length).toBe(1); expect([x[2], x[3], x[4], x[5], x[7]]).toEqual(["سعد", "الندرة", "ون بيس", Q.q, 1]);
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("oddo-log"))[0].due)).toBe(0); // confirmed: not sent again
  await page.goto("/#privacy"); await expect(page.locator(".page")).toContainText("نحفظ الاسم اللي تكتبه وإجاباتك"); expect(errors).toEqual([]); await ctx.close();
});
test("on a test server nothing is collected", async ({ page }) => {
  await page.goto("/"); await openGame(page, "op"); await page.locator("#go").click(); await page.fill("#ans", "ككك"); await page.click("#f button[type=submit]");
  await page.waitForTimeout(3000); expect(await page.evaluate(() => [localStorage.getItem("oddo-log"), localStorage.getItem("oddo-device")])).toEqual([null, null]);
});
