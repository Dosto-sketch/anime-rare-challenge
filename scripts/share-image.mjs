// Draws img/share.jpg (1200×630): the picture WhatsApp, X and others show beside the site's link.
// Run: node scripts/share-image.mjs   (after changing it, bump ?v= on og:image in index.html: chat apps keep old previews)
import { chromium } from "playwright";
import fs from "node:fs";

const b64 = f => fs.readFileSync(new URL(`../${f}`, import.meta.url)).toString("base64");
const logo = fs.readFileSync(new URL("../img/logo.svg", import.meta.url), "utf8")
  .replace(/<rect[^>]*\/>/, "").replace('viewBox="-20 -20 432 140"', 'viewBox="0 0 392 100"');

const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Changa:wght@200..800&display=swap">
<style>
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:#07080a;color:#fff;font-family:Changa}
.bg{position:absolute;top:-8px;left:70px;width:1200px;-webkit-mask-image:linear-gradient(90deg,transparent 0,rgba(0,0,0,.2) 25%,rgba(0,0,0,.26) 47%,#000 62%)}
.t{position:absolute;left:64px;top:0;width:600px;height:630px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
svg{height:66px;display:block}
h1{font-size:112px;font-weight:800;line-height:1.2;color:#f2b84b;white-space:nowrap;margin:24px 0 18px}
p{font-size:36px;font-weight:600;margin-bottom:18px}
.a{display:flex;gap:16px;width:100%}
.a div{flex:1;display:flex;justify-content:space-between;align-items:center;background:#0b0c0f;border:3px solid #34373d;border-radius:14px;padding:8px 22px;font-size:42px;font-weight:800}
.a b{direction:ltr;color:#c3c8cf}
.a .r{border-color:#f2b84b}.a .r b{color:#f2b84b}
</style>
<img class="bg" src="data:image/jpeg;base64,${b64("img/bg/op-xl.jpg")}">
<div class="t">${logo}<h1>الأندر يكسب</h1><p>اذكر عضو في طاقم قبعة القش</p>
<div class="a"><div>لوفي<b>+10</b></div><div class="r">فرانكي<b>+86</b></div></div></div></html>`;

const b = await chromium.launch({ channel: "msedge" });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(html, { waitUntil: "networkidle" });
if (!await p.evaluate(async () => { await document.fonts.ready; return (await document.fonts.load("800 80px Changa", "الأندر")).length; })) throw new Error("Changa did not load");
await p.screenshot({ path: "img/share.jpg", type: "jpeg", quality: 86 });
await b.close();
console.log("img/share.jpg", Math.round(fs.statSync("img/share.jpg").size / 1024), "KB");
