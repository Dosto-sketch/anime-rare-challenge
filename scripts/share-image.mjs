// Draws img/share.jpg (1200×630): the picture WhatsApp, X and others show beside the site's link.
// Run: node scripts/share-image.mjs   (after changing it, bump ?v= on og:image in index.html: chat apps keep old previews)
import { chromium } from "playwright";
import fs from "node:fs";

const b64 = f => fs.readFileSync(new URL(`../${f}`, import.meta.url)).toString("base64");
const logo = fs.readFileSync(new URL("../img/logo.svg", import.meta.url), "utf8")
  .replace(/<rect[^>]*\/>/, "").replace('viewBox="-20 -20 432 140"', 'viewBox="0 0 392 100"');

const o = k => `data:image/webp;base64,${b64(`img/cover/${k}.webp`)}`;
const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@600;800&display=swap">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:#dfbfa8;color:#431713;font-family:Alexandria}
.t{position:absolute;right:64px;top:0;width:560px;height:630px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
svg{height:62px;display:block}svg [fill="#fff"],svg [fill="#ffffff"]{fill:#431713}svg [stroke="#fff"],svg [stroke="#ffffff"]{stroke:#431713}
h1{font-size:92px;font-weight:800;line-height:1.3;margin:22px 0 14px}
p{font-size:33px;font-weight:600;line-height:1.6}
img{position:absolute;object-fit:contain}
</style>
<img src="${o("mafia")}" style="left:70px;top:24px;width:420px;height:372px"><img src="${o("bomb")}" style="left:46px;top:400px;width:150px;height:200px"><img src="${o("fib")}" style="left:200px;top:425px;width:170px;height:180px"><img src="${o("who")}" style="left:390px;top:410px;width:140px;height:195px">
<div class="t">${logo}<h1>ألعاب لجَمعتكم</h1><p>المافيا، القنبلة، الدخيل، ارسمها وغيرها. على جوال واحد أو أونلاين.</p></div></html>`;

const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(html, { waitUntil: "networkidle" });
if (!await p.evaluate(async () => { await document.fonts.ready; return (await document.fonts.load("800 80px Alexandria", "الأندر")).length; })) throw new Error("Alexandria did not load");
await p.screenshot({ path: "img/share.jpg", type: "jpeg", quality: 86 });
await b.close();
console.log("img/share.jpg", Math.round(fs.statSync("img/share.jpg").size / 1024), "KB");
