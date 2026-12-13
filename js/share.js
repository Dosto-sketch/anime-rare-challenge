// "Share my score": a picture of the result (1080×1350, fits a phone story or a chat),
// sent through the phone's own share sheet; on a computer it downloads and copies the link.
const W = 1080, H = 1350;

function loadImg(src) {
  return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}
// Shrink the font until the line fits.
function fit(ctx, text, max, size, weight = 800, family = "Changa") {
  let s = size;
  do { ctx.font = `${weight} ${s}px ${family}, system-ui, sans-serif`; s -= 4; } while (ctx.measureText(text).width > max && s > 20);
}

export async function renderCard(d) {
  try { await Promise.all([document.fonts.load("800 80px Changa"), document.fonts.load("400 80px 'Abril Fatface'")]); } catch {}
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#07080a"; ctx.fillRect(0, 0, W, H);

  const bg = await loadImg(d.bg);
  if (bg) { // cover
    const r = Math.max(W / bg.width, H / bg.height), w = bg.width * r, h = bg.height * r;
    ctx.drawImage(bg, (W - w) / 2, (H - h) / 2, w, h);
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(7,8,10,.55)"); g.addColorStop(.35, "rgba(7,8,10,.35)"); g.addColorStop(.62, "rgba(7,8,10,.88)"); g.addColorStop(1, "rgba(7,8,10,.97)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // the mark: ODD + a gold ball
  ctx.direction = "ltr"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#fff";
  ctx.font = "400 92px 'Abril Fatface', Georgia, serif";
  const mw = ctx.measureText("ODD").width, mx = (W - mw - 84) / 2;
  ctx.fillText("ODD", mx, 150);
  ctx.fillStyle = "#f2b84b"; ctx.beginPath(); ctx.arc(mx + mw + 46, 118, 36, 0, Math.PI * 2); ctx.fill();

  ctx.direction = "rtl"; ctx.textAlign = "center"; const cx = W / 2;
  ctx.fillStyle = "#fff"; fit(ctx, d.name, W - 160, 80); ctx.fillText(d.name, cx, 760);
  ctx.fillStyle = "rgba(255,255,255,.72)"; ctx.font = "600 40px Changa, system-ui, sans-serif"; ctx.fillText(d.label, cx, 830);
  ctx.fillStyle = d.color; ctx.direction = "ltr"; fit(ctx, d.score, W - 140, d.unit ? 200 : 130); ctx.fillText(d.score, cx, 990);
  ctx.direction = "rtl";
  if (d.unit) { ctx.fillStyle = d.color; ctx.font = "700 42px Changa, system-ui, sans-serif"; ctx.fillText(d.unit, cx, 1045); }
  ctx.fillStyle = "#fff"; fit(ctx, d.rank, W - 160, 54, 700); ctx.fillText(d.rank, cx, 1120);
  if (d.rare) { ctx.fillStyle = "rgba(255,255,255,.78)"; fit(ctx, d.rare, W - 160, 38, 600); ctx.fillText(d.rare, cx, 1180); }

  ctx.fillStyle = d.color; ctx.fillRect(0, H - 120, W, 120);
  ctx.fillStyle = "#111214"; ctx.font = "800 46px Changa, system-ui, sans-serif"; ctx.fillText("جرّب تغلبني", cx, H - 64);
  ctx.direction = "ltr"; ctx.font = "600 28px Changa, system-ui, sans-serif"; ctx.fillText(d.host, cx, H - 22);
  return new Promise(res => c.toBlob(res, "image/png"));
}

// Returns what happened: "shared" | "cancel" | "copied" | "downloaded".
export async function shareResult(d) {
  const text = `جبت ${d.score} في تحدي ${d.name} على ODDO، جرّب تغلبني`;
  const blob = await renderCard(d);
  const file = blob && new File([blob], `oddo-${d.id}.png`, { type: "image/png" });
  const tryShare = async data => {
    try { await navigator.share(data); return "shared"; }
    catch (e) { return e && e.name === "AbortError" ? "cancel" : null; }
  };
  if (file && navigator.canShare?.({ files: [file] })) { const r = await tryShare({ files: [file], text, url: d.url }); if (r) return r; }
  if (navigator.share) { const r = await tryShare({ text, url: d.url }); if (r) return r; }
  if (blob) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  try { await navigator.clipboard.writeText(`${text}\n${d.url}`); return "copied"; } catch { return "downloaded"; }
}

// Opens the phone's share sheet with plain text (or copies it): "shared" | "cancel" | "copied" | "failed".
export async function shareText(text) {
  if (navigator.share) {
    try { await navigator.share({ text }); return "shared"; }
    catch (e) { if (e && e.name === "AbortError") return "cancel"; }
  }
  try { await navigator.clipboard.writeText(text); return "copied"; } catch { return "failed"; }
}
