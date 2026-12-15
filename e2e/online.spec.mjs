// Plays online through the real public relays, so it needs internet. Skip with SKIP_ONLINE=1.
import { test, expect } from "@playwright/test";
import { pointsOf, ptsOf, openGame, question, rarest, commonest, watchErrors } from "./helpers.mjs";

test.skip(!!process.env.SKIP_ONLINE, "online test skipped");
const PIC = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

async function openOnline(page, gameId, name) {
  await page.goto("/");
  await openGame(page, gameId);
  await page.locator("#m-on").click();
  await page.locator("#go").click();
  await page.fill("#on-name", name);
}

test("online: the host judges answers, opens questions together, and keeps the clock", async ({ browser }) => {
  test.setTimeout(180_000);
  const [host, guest, cheat] = await Promise.all([0, 1, 2].map(async () => (await browser.newContext()).newPage()));
  await guest.addInitScript(pic => localStorage.setItem("rare-profile-v1", JSON.stringify({ name: "", pic })), PIC);
  const errors = [...[host, guest].map(watchErrors)];

  await openOnline(host, "op", "Host");
  await host.click("#on-create");
  const code = (await host.locator(".code").textContent({ timeout: 30_000 })).trim();
  expect(code).toMatch(/^[A-Z0-9]{6}$/);

  // the guest starts on another game and types the code loosely: they land in the host's game
  await openOnline(guest, "aot", "Guest");
  await guest.fill("#on-code", code.toLowerCase().slice(0, 3) + "-" + code.slice(3).toLowerCase());
  await guest.click("#on-join");
  await expect(guest.locator(".plist")).toContainText("Host", { timeout: 30_000 });
  await expect(guest).toHaveTitle(/ون بيس/);

  // the guest's profile picture travels through the host to everyone (the host has none: an initial)
  await expect(host.locator(".plist img")).toHaveCount(1, { timeout: 20_000 });
  await expect(guest.locator(".plist img")).toHaveCount(1, { timeout: 20_000 });

  // a third player who skips the page and talks to the room with a script
  await cheat.goto("/");
  await cheat.evaluate(async code => {
    const net = await import("/js/net.js");
    const s = await net.roomSecrets(code), me = await net.newIdentity();
    window.rooms = [];
    const c = net.connect({ ...s, ident: me, listen: "down", onMsg: (_f, m) => { if (m.t === "room") window.rooms.push(m.room); }, onReady: () => c.send("up", { t: "hello", name: "Cheat" }) });
    setInterval(() => c.send("up", { t: "ping" }), 3000);
    window.cheat = { id: me.id, send: m => c.send("up", m) };
  }, code);
  await expect(host.locator(".plist")).toContainText("Cheat", { timeout: 30_000 });
  const cheatId = await cheat.evaluate(() => window.cheat.id);
  const lastRoom = () => cheat.evaluate(() => window.rooms.at(-1));
  const myAnswer = async r => (await lastRoom()).answers?.[cheatId]?.["r" + r];

  await host.click("#lb-start");
  const q1 = (await host.locator(".qtext").textContent()).trim();
  await expect(guest.locator(".qtext")).toHaveText(q1, { timeout: 15_000 });
  await expect.poll(async () => (await lastRoom()).phase, { timeout: 15_000 }).toBe("play");
  expect((await lastRoom()).order).toHaveLength(1); // nobody gets the questions ahead of time
  const Q1 = question(q1);

  // claim the rarest answer by number, with points, and a wrong text: the host checks the text itself
  const r = await lastRoom();
  await cheat.evaluate(m => window.cheat.send(m), { t: "answer", round: r.round, r: 0, text: "zzzz", idx: Q1.a.indexOf(rarest(Q1)), pts: 99 });
  await guest.fill("#ans", rarest(Q1)[0]); await guest.click("#f button[type=submit]");
  // answered, the host not yet: the guest sees only their own answer, its rarity and points; no totals move yet
  await expect(guest.locator("#w-mine")).toContainText(rarest(Q1)[0], { timeout: 15_000 });
  await expect(guest.locator("#w-mine")).toContainText(`+${ptsOf(Q1, rarest(Q1))}`);
  await expect(guest.locator(".board")).toHaveCount(0);
  await expect(guest.locator("#hud")).toContainText("Guest: 0");
  await expect(host.locator("#hud")).toContainText("Guest: 0");
  await host.fill("#ans", commonest(Q1)[0]); await host.click("#f button[type=submit]");
  await expect(host.locator(".answers-now")).toContainText("Cheat", { timeout: 15_000 });
  await expect.poll(() => myAnswer(0), { timeout: 15_000 }).toMatchObject({ idx: -1, pts: 0 });
  await expect(guest.locator("#hud")).toContainText(`Guest: ${ptsOf(Q1, rarest(Q1))}`, { timeout: 15_000 });
  await expect(host.locator("#hud")).toContainText(`Host: ${ptsOf(Q1, commonest(Q1))}`);

  // everyone done reading → the next question opens for all at once
  await host.click("#next");
  await expect(host.locator("h2")).toContainText("ننتظر");
  await guest.click("#next");
  await cheat.evaluate(m => window.cheat.send(m), { t: "ready", round: r.round, r: 0 });
  await expect(host.locator(".qnum .eyebrow")).toHaveText("السؤال 2 من 9", { timeout: 15_000 });
  await expect(guest.locator(".qnum .eyebrow")).toHaveText("السؤال 2 من 9", { timeout: 15_000 });
  await expect.poll(async () => (await lastRoom()).order?.length, { timeout: 15_000 }).toBe(2);

  // the others answer; the script answers right but after the host's clock ran out → 0
  const Q2 = question(await host.locator(".qtext").textContent());
  await guest.fill("#ans", commonest(Q2)[0]); await guest.click("#f button[type=submit]");
  await host.fill("#ans", commonest(Q2)[0]); await host.click("#f button[type=submit]");
  await host.waitForTimeout(34_000);
  await cheat.evaluate(m => window.cheat.send(m), { t: "answer", round: r.round, r: 1, text: rarest(Q2)[0] });
  await expect(host.locator(".answers-now")).toContainText("Cheat", { timeout: 15_000 });
  await expect.poll(() => myAnswer(1), { timeout: 15_000 }).toMatchObject({ pts: 0, timedOut: true });

  expect(errors.flat()).toEqual([]);
});

test("same-word game: the room scores only when everyone wrote the same word", async ({ browser }) => {
  test.setTimeout(120_000);
  const [host, guest] = await Promise.all([0, 1].map(async () => (await browser.newContext()).newPage()));
  const errors = [host, guest].map(watchErrors);
  await host.goto("/");
  await openGame(host, "sync");
  await expect(host.locator("#m-solo")).toContainText("فرق"); // on one device in teams, or online
  await host.locator("#m-on").click();
  await host.locator("#go").click();
  await host.fill("#on-name", "Host");
  await host.click("#on-create");
  const code = (await host.locator(".code").textContent({ timeout: 30_000 })).trim();
  await openOnline(guest, "op", "Guest");
  await guest.fill("#on-code", code);
  await guest.click("#on-join");
  await expect(host.locator(".plist")).toContainText("Guest", { timeout: 30_000 });
  await host.click("#lb-start");
  await expect(guest.locator(".sync-word")).toBeVisible({ timeout: 15_000 });

  // the same word, spelled a little differently ("ال", ة/ه): +100 for both
  await host.fill("#ans", "الطاولة"); await host.click("#f button[type=submit]");
  await expect(host.locator("#w-mine")).toContainText("الطاولة");
  await expect(host.locator("#hud")).toContainText("Host: 0");
  await guest.fill("#ans", "طاوله"); await guest.click("#f button[type=submit]");
  await expect(host.locator(".sync-verdict.hit")).toContainText("+100", { timeout: 15_000 });
  await expect(guest.locator(".sync-verdict.hit")).toContainText("+100", { timeout: 15_000 });
  await expect(guest.locator("#hud")).toContainText("Guest: 100");

  // different words: nobody scores
  await host.click("#next"); await guest.click("#next");
  await expect(host.locator(".qnum .eyebrow")).toHaveText("السؤال 2 من 9", { timeout: 15_000 });
  await host.fill("#ans", "بحر"); await host.click("#f button[type=submit]");
  await guest.fill("#ans", "جبل"); await guest.click("#f button[type=submit]");
  await expect(host.locator(".sync-verdict.miss")).toContainText("+0", { timeout: 15_000 });
  await expect(host.locator("#hud")).toContainText("Host: 100");
  expect(errors.flat()).toEqual([]);
});
