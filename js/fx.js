// ---------- Motion: smooth scrolling, rolling numbers, tilting posters, a split-flap room code ----------
// smoothScroll() uses Lenis (MIT, darkroom.engineering), vendored in js/vendor/lenis.mjs.
//
// rollNumbers(), tilt() and splitFlap() are plain-JS ports of three React Bits components
// (CountUp, TiltedCard, SplitFlapText), cut down to what this game uses:
//   React Bits, https://github.com/DavidHDev/react-bits
//   Copyright (c) 2026 David Haz. MIT + Commons Clause License Condition v1.0.
//   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
//   documentation files (the "Software"), to deal in the Software without restriction, including without limitation
//   the rights to use, copy, modify, merge, publish, and distribute the Software as part of an application, website,
//   or product, subject to the following conditions: The above copyright notice and this permission notice shall be
//   included in all copies or substantial portions of the Software. Commons Clause: you may not sell, sublicense, or
//   redistribute the components themselves, whether alone, in a bundle, or as a ported version.
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND.

import Lenis from "./vendor/lenis.mjs";

const reduced = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const clamp01 = v => clamp(v, 0, 1);
const smooth = (e0, e1, v) => { const t = clamp01((v - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const mod10 = v => ((v % 10) + 10) % 10;

// ---------- Smooth scroll (Lenis) ----------
let lenis = null;
export function smoothScroll() {
  if (lenis) return;
  // One driver (autoRaf). Reduced motion is left to Lenis itself (respectReducedMotion, on by default):
  // it stops smoothing but keeps running. The sliding table of results scrolls natively (allowNestedScroll).
  lenis = new Lenis({ autoRaf: true, anchors: true, allowNestedScroll: true });
}
// Jump to the top when a new screen is drawn (no glide: the old screen is already gone).
export function toTop() {
  if (lenis) { lenis.reset(); lenis.scrollTo(0, { immediate: true, force: true }); } // reset: drop a scroll Lenis has not seen yet
  else scrollTo(0, 0);
}

// ---------- CountUp (roll mode) ----------
// Each digit is a column that spins to its value, the low digits a few extra turns, with a small spring at the end.
const CELL = 1.2, STAGGER = 0.07;
function makeSpring(overshoot) {
  const log = Math.log(Math.min(0.5, Math.max(0.001, overshoot)));
  const zeta = -log / Math.sqrt(Math.PI * Math.PI + log * log);
  const damped = Math.PI / 0.52, natural = damped / Math.sqrt(1 - zeta * zeta);
  const raw = t => 1 - Math.exp(-zeta * natural * t) * (Math.cos(damped * t) + ((zeta * natural) / damped) * Math.sin(damped * t));
  const residual = 1 - raw(1);
  return t => (t >= 1 ? 1 : raw(t) + residual * t * t * t);
}

// Finds the first number in el's text ("1,234" or "697,000,000") and rolls it up from zero when el comes into view.
function rollOne(el, { duration = 1.6, delay = 0.25 } = {}) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node, m;
  while ((node = walker.nextNode()) && !(m = /\d[\d,]*/.exec(node.nodeValue)));
  if (!node || !m) return;
  const digits = m[0].replace(/,/g, ""), sep = m[0].includes(",");
  if (+digits === 0) return;

  const before = node.nodeValue.slice(0, m.index), after = node.nodeValue.slice(m.index + m[0].length);
  const wrap = document.createElement("span");
  wrap.className = "roll";
  const sr = document.createElement("span");
  sr.className = "sr"; sr.textContent = m[0];
  const vis = document.createElement("span");
  vis.className = "roll-vis"; vis.setAttribute("aria-hidden", "true");
  wrap.append(sr, vis);

  // columns from the left; place = power of ten
  const cols = [];
  const n = digits.length;
  for (let i = 0; i < n; i++) {
    const place = n - 1 - i;
    const box = document.createElement("span");
    box.className = "roll-col";
    const strip = document.createElement("span");
    strip.className = "roll-strip";
    const cells = [-1, 0, 1, 2].map(o => { const c = document.createElement("span"); c.textContent = String(mod10(o)); strip.append(c); return c.firstChild; });
    box.append(strip); vis.append(box);
    cols.push({ box, strip, cells, place, to: +digits[i], enter: place > 0 });
    if (sep && place > 0 && place % 3 === 0) {
      const s = document.createElement("span");
      s.className = "roll-sep"; s.textContent = ",";
      vis.append(s); cols.at(-1).sepNode = s;
    }
  }
  const value = +digits;
  cols.forEach((c, index) => {
    const rank = cols.length - 1 - index;
    const turns = Math.min(Math.floor(value / 10 ** (c.place + 1)), Math.max(0, 3 - rank));
    c.delta = c.to + 10 * turns;
    c.ease = makeSpring(Math.min(0.12, Math.max(0.01, 0.35 / Math.max(1, c.delta))));
    c.base = 0;
  });

  node.nodeValue = before;
  node.parentNode.insertBefore(wrap, node.nextSibling);
  if (after) wrap.after(document.createTextNode(after));

  const settle = () => {
    cols.forEach(c => {
      c.cells.forEach((t, o) => { t.nodeValue = String(mod10(c.to + o - 1)); });
      c.strip.style.transform = `translateY(${-CELL}em)`;
      c.box.style.width = c.box.style.opacity = "";
      if (c.sepNode) c.sepNode.style.width = c.sepNode.style.opacity = "";
    });
  };
  if (reduced()) { settle(); return; }

  // leading columns start collapsed and open as their digit arrives
  const widths = cols.map(c => c.box.getBoundingClientRect().width);
  const sepW = cols.map(c => c.sepNode?.getBoundingClientRect().width || 0);
  const fade = (c, i, p) => {
    c.box.style.width = `${(p * widths[i]).toFixed(2)}px`; c.box.style.opacity = p.toFixed(3);
    if (c.sepNode) { c.sepNode.style.width = `${(p * sepW[i]).toFixed(2)}px`; c.sepNode.style.opacity = p.toFixed(3); }
  };
  cols.forEach((c, i) => c.enter && fade(c, i, 0));

  const play = () => {
    const stagger = cols.length > 1 ? Math.min(STAGGER, (duration * 0.4) / (cols.length - 1)) : 0;
    const span = Math.max(0.001, duration - stagger * (cols.length - 1));
    let t0 = 0;
    const frame = now => {
      if (!t0) t0 = now;
      const t = (now - t0) / 1000;
      cols.forEach((c, i) => {
        const u = clamp01((t - i * stagger) / span);
        const pos = c.delta * c.ease(u), base = Math.floor(pos);
        if (base !== c.base) { c.base = base; c.cells.forEach((tn, o) => { tn.nodeValue = String(mod10(base + o - 1)); }); }
        c.strip.style.transform = `translateY(${(-(1 + pos - base) * CELL).toFixed(4)}em)`;
        if (c.enter) fade(c, i, smooth(0, 0.45, u));
      });
      if (t < duration) requestAnimationFrame(frame); else settle();
    };
    setTimeout(() => requestAnimationFrame(frame), delay * 1000);
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); play(); } });
    io.observe(wrap);
  } else play();
}
export function rollNumbers(els, opts) { els.forEach((el, i) => rollOne(el, { ...opts, delay: (opts?.delay ?? 0.25) + i * 0.08 })); }

// ---------- TiltedCard ----------
// The poster leans toward the pointer on a spring, with a soft glare where the light would catch it.
// Mouse and pen: on hover. Touch: while the finger is down (scrolling still works).
function spring(state, key, target, omega, zeta, dt) {
  const v = "v" + key, steps = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / steps;
  for (let i = 0; i < steps; i++) {
    state[v] += (omega * omega * (target - state[key]) - 2 * zeta * omega * state[v]) * h;
    state[key] += state[v] * h;
  }
  const settled = Math.abs(target - state[key]) < 0.001 && Math.abs(state[v]) < 0.01;
  if (settled) { state[key] = target; state[v] = 0; }
  return !settled;
}
export function tilt(area, body, { amplitude = 9, scale = 1.03, smoothness = 0.6, glare = 0.45 } = {}) {
  if (!area || !body || area.dataset.tilt) return;
  area.dataset.tilt = "1";
  const shine = document.createElement("span");
  shine.className = "tilt-glare"; shine.setAttribute("aria-hidden", "true");
  body.append(shine);
  const st = { rx: 0, vrx: 0, ry: 0, vry: 0, lift: 0, vlift: 0 };
  const ptr = { nx: 0, ny: 0, on: false };
  const omega = 20 * Math.pow(0.2, smoothness), zeta = 1 - 0.3 * smoothness;
  let raf = 0, last = 0;
  const frame = now => {
    raf = 0;
    const dt = clamp((now - last) / 1000 || 0, 0, 0.05); last = now;
    const amp = amplitude * (reduced() ? 0.3 : 1);
    let busy = spring(st, "rx", ptr.on ? -ptr.ny * amp : 0, omega, zeta, dt);
    busy = spring(st, "ry", ptr.on ? ptr.nx * amp : 0, omega, zeta, dt) || busy;
    busy = spring(st, "lift", ptr.on ? 1 : 0, omega, Math.max(zeta, 0.85), dt) || busy;
    const s = 1 + (scale - 1) * st.lift;
    body.style.transform = st.lift < 0.001 && !busy ? "" : `perspective(900px) rotateX(${st.rx.toFixed(3)}deg) rotateY(${st.ry.toFixed(3)}deg) scale(${s.toFixed(4)})`;
    const reach = Math.max(amp, 1);
    body.style.setProperty("--tc-gx", `${(50 + (st.ry / reach) * 46).toFixed(2)}%`);
    body.style.setProperty("--tc-gy", `${(50 - (st.rx / reach) * 46).toFixed(2)}%`);
    body.style.setProperty("--tc-glare", (glare * Math.max(st.lift, Math.min(1, Math.hypot(st.rx, st.ry) / reach))).toFixed(3));
    if (busy) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const track = e => {
    const r = area.getBoundingClientRect();
    ptr.nx = clamp((e.clientX - r.left - r.width / 2) / (r.width / 2), -1, 1);
    ptr.ny = clamp((e.clientY - r.top - r.height / 2) / (r.height / 2), -1, 1);
    wake();
  };
  area.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") { ptr.on = true; track(e); } });
  area.addEventListener("pointermove", e => { if (ptr.on) track(e); });
  area.addEventListener("pointerleave", () => { ptr.on = false; wake(); });
  area.addEventListener("pointerdown", e => { if (e.pointerType === "touch") { ptr.on = true; track(e); } });
  for (const ev of ["pointerup", "pointercancel"]) area.addEventListener(ev, e => { if (e.pointerType === "touch") { ptr.on = false; wake(); } });
}

// ---------- SplitFlapText ----------
// A departures-board flip for the room code: each tile shuffles through a few letters, then lands, left to right.
// The letters are drawn from data attributes, so the element's text stays just the code (screen readers, copy, tests).
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const pickGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
export function splitFlap(el, text, { animate = true, flipMs = 110, stagger = 70, flips = 7 } = {}) {
  el.classList.add("flap");
  el.textContent = "";
  const sr = document.createElement("span");
  sr.className = "flap-sr"; sr.textContent = text;
  el.append(sr);
  const tiles = [...text].map(ch => {
    const t = document.createElement("span");
    t.className = "flap-tile"; t.setAttribute("aria-hidden", "true");
    t.innerHTML = `<i class="flap-h flap-top"></i><i class="flap-h flap-bot"></i>`;
    el.append(t);
    return { t, top: t.children[0], bot: t.children[1], target: ch };
  });
  const show = (tile, cur, next) => {
    tile.top.dataset.c = next; tile.bot.dataset.c = cur;
    tile.t.querySelectorAll(".flap-f").forEach(f => f.remove());
    if (cur === next) return;
    const front = document.createElement("i"), back = document.createElement("i");
    front.className = "flap-f flap-front"; front.dataset.c = cur;
    back.className = "flap-f flap-back"; back.dataset.c = next;
    tile.t.append(front, back);
  };
  if (!animate || reduced()) { tiles.forEach(tl => show(tl, tl.target, tl.target)); return; }

  el.style.setProperty("--flap-ms", `${flipMs}ms`);
  const plans = tiles.map((tl, i) => ({ tl, seq: [...Array.from({ length: flips }, pickGlyph), tl.target], start: i * stagger, step: -1, prev: " " }));
  tiles.forEach(tl => show(tl, " ", " "));
  let t0 = 0;
  const tick = now => {
    if (!el.isConnected) return;
    if (!t0) t0 = now;
    const elapsed = now - t0;
    let running = false;
    for (const p of plans) {
      const local = elapsed - p.start;
      if (local < 0) { running = true; continue; }
      const step = Math.floor(local / flipMs);
      if (step < p.seq.length) {
        running = true;
        if (step !== p.step) { const cur = step === 0 ? " " : p.seq[step - 1]; p.step = step; show(p.tl, cur, p.seq[step]); }
      } else if (p.step !== Infinity) { p.step = Infinity; show(p.tl, p.tl.target, p.tl.target); }
    }
    if (running) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
