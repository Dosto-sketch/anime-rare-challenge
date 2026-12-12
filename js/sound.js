// ---------- Sound effects: short tones made in the browser (no audio files) ----------
let AC = null;
let soundOn = (() => { try { return localStorage.getItem("rare-sound") !== "off"; } catch { return true; } })();
function audioCtx() {
  if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); }
  if (AC.state === "suspended") AC.resume();
  return AC;
}
function tone(freq, at, dur, { type = "triangle", vol = .18, slide = 0 } = {}) {
  const a = audioCtx(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
const SFX = {
  correct() { tone(660, 0, .14); tone(990, .1, .24); },
  rare() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * .07, .22, { vol: .15 })); tone(2093, .3, .45, { type: "sine", vol: .09 }); },
  wrong() { tone(233, 0, .22, { type: "sawtooth", vol: .08, slide: .75 }); tone(175, .17, .34, { type: "sawtooth", vol: .08, slide: .7 }); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .26, { vol: .16 })); [784, 1047, 1319].forEach(f => tone(f, .52, .8, { vol: .1 })); },
  end() { [523, 659, 784].forEach((f, i) => tone(f, i * .11, .24, { vol: .14 })); },
  lose() { [392, 370, 349, 311].forEach((f, i) => tone(f, i * .22, .32, { vol: .12 })); },
  // wah-wah-wah-waaah: for whoever came last
  trombone() { [[311, 0], [294, .42], [277, .84]].forEach(([fr, t]) => tone(fr, t, .38, { type: "sawtooth", vol: .07, slide: .96 })); tone(262, 1.26, 1.1, { type: "sawtooth", vol: .07, slide: .9 }); },
  // the winner's horn
  horn() { [0, .18, .36].forEach(t => [466, 587, 698].forEach(fr => tone(fr, t, .16, { type: "square", vol: .05 }))); [466, 587, 698, 932].forEach(fr => tone(fr, .56, .7, { type: "square", vol: .05 })); },
  click() { tone(880, 0, .07, { type: "sine", vol: .12 }); },
};
let lastSfx = "";
export function sfx(name) { lastSfx = name; if (soundOn) { try { SFX[name](); } catch {} } }
export const isSoundOn = () => soundOn;
export function setSoundOn(on) { soundOn = on; try { localStorage.setItem("rare-sound", on ? "on" : "off"); } catch {} }
