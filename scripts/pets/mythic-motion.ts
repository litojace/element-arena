// A motion prototype for the Mythical pet proposal
// (docs/pets/mythic-proposal/README.md): each drafted skin's own parts as
// the game draws them (petLayers), moved here by a simple stand-in for the
// rig, with the proposed aura, signature move and entrance drawn on top.
// The aura, signature and entrance are prototypes: the game has none of
// them yet. Writes a frame strip and an mp4.
//
//   npx tsx scripts/pets/mythic-motion.ts <outDir>
//
// Phases (seconds): entrance 0–1.2, idle 1.2–3.4, signature 3.4–5,
// running (side view) 5–6.6.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { chromium } from "playwright";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { petLayers, type PetView } from "../../apps/client/src/pets/pet-art";

const [, , outDir = "out"] = process.argv;
const FPS = Number(process.env.FPS ?? 24);
const SECONDS = 6.6;
const SIZE = 360;
const IDS = [
  "pet-sproutling-aurora",
  "pet-quillpup-cometking",
  "pet-shellkin-leviathan",
];
mkdirSync(`${outDir}/frames`, { recursive: true });

const pets = IDS.map((id, i) => {
  const skin = PET_SKIN_BY_ID[id]!;
  const views = Object.fromEntries(
    (["front3q", "side"] as PetView[]).map((v) => [
      v,
      petLayers(skin, `m${i}${v}`, v),
    ]),
  );
  return {
    id,
    name: skin.name,
    species: skin.species,
    aura: skin.mythic?.aura,
    colors: skin.colors,
    glow: skin.glow,
    views,
  };
});

const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({
  viewport: { width: SIZE * 3, height: SIZE + 40 },
});
await page.setContent(`<!doctype html><html><head><style>
  body{margin:0;background:#1d2140;font:bold 18px system-ui,sans-serif;color:#fff}
  .row{display:flex}
  .cell{width:${SIZE}px;height:${SIZE}px;background:radial-gradient(#3b4380,#1d2140)}
  .cell svg{width:100%;height:100%;overflow:visible}
  .names{display:flex;height:40px}.names div{width:${SIZE}px;text-align:center;line-height:40px}
  #phase{position:absolute;left:8px;top:8px;font:13px system-ui;color:#aab}
</style></head><body><div id="phase"></div><div class="row" id="row"></div><div class="names" id="names"></div></body></html>`);

await page.evaluate((pets) => {
  const row = document.getElementById("row")!;
  const names = document.getElementById("names")!;
  (window as any).pets = pets;
  for (const p of pets) {
    row.insertAdjacentHTML(
      "beforeend",
      `<div class="cell"><svg viewBox="-5 -10 110 110" id="${p.id}"></svg></div>`,
    );
    names.insertAdjacentHTML("beforeend", `<div>${p.name}</div>`);
  }
}, pets);

// One frame at time t, for every pet (runs in the page).
const frameFn = `
(t) => {
  const TAU = Math.PI * 2;
  const phase = t < 1.2 ? "entrance" : t < 3.4 ? "idle" : t < 5 ? "signature" : "running";
  document.getElementById("phase").textContent = "prototype · " + phase + " · " + t.toFixed(2) + " s";
  const ease = (q) => 1 - Math.pow(1 - Math.min(1, Math.max(0, q)), 3);
  for (const p of window.pets) {
    const svg = document.getElementById(p.id);
    const view = phase === "running" ? "side" : "front3q";
    const L = p.views[view];
    const c = p.colors;
    const flies = p.species === "sproutling";
    // ---- the body's motion: a float, a run's bounce ----
    let bob = flies ? -3 - 2.2 * Math.sin(t * 2.4) : -0.8 * Math.abs(Math.sin(t * 2.4));
    if (phase === "running") bob = flies ? -6 - 1.5 * Math.sin(t * 9) : -2.2 * Math.abs(Math.sin(t * 9));
    let scale = 1, alpha = 1, tilt = 0;
    // entrance: drop in (starfall), rise from below (tide), unfurl (aurora)
    const e = ease(t / 1.0);
    if (phase === "entrance") {
      if (p.aura === "orbit-comet") { bob += -60 * (1 - e); alpha = Math.min(1, t / 0.5); }
      else if (p.aura === "orbit-fish") { bob += 18 * (1 - e); alpha = Math.min(1, t / 0.6); }
      else { scale = 0.6 + 0.4 * e; alpha = Math.min(1, t / 0.4); }
    }
    // signature
    const s = phase === "signature" ? (t - 3.4) / 1.6 : -1;
    const sig = s >= 0 ? Math.sin(Math.PI * s) : 0;
    if (p.aura === "orbit-comet" && s >= 0) tilt = -8 * sig; // looks up at its comet
    if (p.aura === "orbit-fish" && s >= 0) bob += -2 * sig;
    const cx = 50, gy = 92;
    const body = "translate(" + cx + " " + gy + ") rotate(" + tilt + ") scale(" + scale + ") translate(" + (-cx) + " " + (-gy + bob) + ")";
    // ---- a layer's own motion ----
    const own = (name) => {
      if (name === "tail") {
        const r = view === "side" ? [66, 79] : [67, 80];
        const wag = phase === "running" ? 14 * Math.sin(t * 9) : 8 * Math.sin(t * 3);
        return "rotate(" + wag.toFixed(2) + " " + r[0] + " " + r[1] + ")";
      }
      if (name === "accBack" && p.species === "sproutling") {
        // the veil ripples; it streams back when it runs
        const sk = phase === "running" ? -8 + 3 * Math.sin(t * 7) : 4 * Math.sin(t * 1.8);
        return "translate(50 36) skewX(" + sk.toFixed(2) + ") translate(-50 -36)";
      }
      if (name === "accFront" && p.species === "sproutling" && s >= 0) {
        const k = 1 + 0.22 * sig; // its bloom opens
        return "translate(50 34) scale(" + k + ") translate(-50 -34)";
      }
      return "";
    };
    // ---- the aura (prototype): what is behind and what is in front ----
    let back = "", front = "";
    const comet = (x, y, ang, k) => {
      const tx = Math.cos(ang) * 15 * k, ty = Math.sin(ang) * 15 * k;
      return '<path d="M' + x + ' ' + y + ' L ' + (x - tx + ty * 0.25) + ' ' + (y - ty - tx * 0.25) + ' L ' + (x - tx - ty * 0.25) + ' ' + (y - ty + tx * 0.25) + ' Z" fill="' + c.accent + '" opacity=".75"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (3.6 * k) + '" fill="#fff" stroke="' + c.trim + '" stroke-width="1.4"/>' +
        '<path d="M' + x + ' ' + (y - 2.4 * k) + ' l .7 1.7 l 1.7 .7 l -1.7 .7 l -.7 1.7 l -.7 -1.7 l -1.7 -.7 l 1.7 -.7 Z" fill="' + c.trim + '"/>';
    };
    const fish = (x, y, dir, col, k) =>
      '<g transform="translate(' + x + ' ' + y + ') scale(' + (dir * k) + ' ' + k + ')"><path d="M-4 0 C -2 -3 3 -3 4 0 C 3 3 -2 3 -4 0 Z M-4 0 L -7 -2.4 L -7 2.4 Z" fill="' + col + '" stroke="#0b2a33" stroke-width=".8"/><circle cx="2" cy="-.6" r=".7" fill="#0b2a33"/></g>';
    const auraOn = phase !== "entrance" || t > 0.6;
    if (p.aura === "orbit-comet" && auraOn) {
      const speed = s >= 0 ? 2.2 + 3 * sig : 2.2;
      const a = t * speed;
      const x = 50 + Math.cos(a) * 30, y = 30 + Math.sin(a) * 7 + (view === "side" ? 2 : 0);
      const piece = comet(x, y, a + Math.PI / 2 * (Math.sin(a) >= 0 ? 1 : 1), Math.sin(a) >= 0 ? 1 : 0.8);
      if (Math.sin(a) >= 0) front += piece; else back += '<g opacity=".7">' + piece + '</g>';
      if (s >= 0 && sig > 0.6) front += '<circle cx="50" cy="26" r="' + (6 + 10 * sig) + '" fill="none" stroke="#fff" stroke-width="1.2" opacity="' + (1 - sig) * 2 + '"/>';
    }
    if (p.aura === "orbit-fish" && auraOn) {
      const cols = [c.trim, "#ff7aa8", c.accent];
      for (let i = 0; i < 3; i++) {
        const a = t * 1.3 + (i * TAU) / 3;
        const x = 50 + Math.cos(a) * (view === "side" ? 52 : 47), y = 62 + Math.sin(a) * 11 - (s >= 0 ? 10 * sig : 0);
        const dir = -Math.sin(a) >= 0 ? -1 : 1;
        const piece = fish(x, y, dir, cols[i], Math.sin(a) >= 0 ? 1.6 : 1.2);
        if (Math.sin(a) >= 0) front += piece; else back += '<g opacity=".75">' + piece + '</g>';
      }
      if (s >= 0) back += '<ellipse cx="50" cy="93" rx="' + (20 + 40 * s) + '" ry="' + (4 + 8 * s) + '" fill="none" stroke="' + c.accent + '" stroke-width="1.6" opacity="' + (1 - s) + '"/>';
    }
    if (p.aura === "aurora-curtain" && auraOn) {
      // Curtains of light: rays rising from a waving hem, fading upward,
      // their colour drifting along it.
      const bands = [c.accent, c.body, c.body2 || c.trim];
      const lift = s >= 0 ? sig : 0;
      for (let x = 6; x <= 94; x += 2.5) {
        const hem = 34 + 5 * Math.sin(x / 11 + t * 1.7) + 3 * Math.sin(x / 5 - t * 2.3);
        const h = 12 + 6 * Math.sin(x / 7 + t * 2.1) + 10 * lift;
        const col = bands[Math.floor(((x / 30 + t * 0.4) % 3 + 3) % 3)];
        const op = (0.28 + 0.22 * Math.sin(x / 4 + t * 3)) * (1 + lift) * (1 - Math.abs(x - 50) / 70);
        back += '<path d="M' + x + ' ' + hem.toFixed(2) + ' L ' + x + ' ' + (hem - h).toFixed(2) + '" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round" opacity="' + op.toFixed(3) + '"/>';
      }
      if (s >= 0) for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU, r = 6 + 22 * s;
        front += '<ellipse cx="' + (50 + Math.cos(a) * r) + '" cy="' + (30 + Math.sin(a) * r * 0.6) + '" rx="2.2" ry="1.2" fill="' + c.trim + '" opacity="' + (1 - s) + '"/>';
      }
    }
    if (phase === "entrance" && p.aura === "orbit-comet" && t < 1) {
      const q = t / 1;
      back += '<path d="M50 ' + (-10 + 80 * e - 40) + ' L 50 ' + (-10 + 80 * e) + '" stroke="#fff" stroke-width="' + (3 * (1 - q) + 1) + '" stroke-linecap="round" opacity="' + (1 - q) + '"/>';
      if (q > 0.8) front += '<circle cx="50" cy="88" r="' + (10 + 60 * (q - 0.8)) + '" fill="none" stroke="#fff" stroke-width="1.5" opacity="' + (1 - q) * 5 + '"/>';
    }
    if (phase === "entrance" && p.aura === "orbit-fish") {
      back += '<ellipse cx="50" cy="93" rx="' + (30 + 20 * e) + '" ry="' + (6 + 4 * e) + '" fill="' + c.accent + '" opacity="' + (0.35 * (1 - e)) + '"/>';
    }
    // running: what it leaves behind
    if (phase === "running") {
      for (let i = 0; i < 4; i++) {
        const q = ((t * 2 + i / 4) % 1);
        const x = 70 + q * 26, y = (flies ? 70 : 82) - q * 8 + (i % 2) * 4;
        const op = (1 - q) * 0.9;
        if (p.aura === "orbit-comet") back += '<path d="M' + x + ' ' + (y - 2) + ' l .6 1.4 l 1.4 .6 l -1.4 .6 l -.6 1.4 l -.6 -1.4 l -1.4 -.6 l 1.4 -.6 Z" fill="#fff" opacity="' + op + '"/>';
        else if (p.aura === "orbit-fish") back += '<circle cx="' + x + '" cy="' + (y - 4) + '" r="' + (1.2 + q * 1.4) + '" fill="none" stroke="#e6fbff" stroke-width=".7" opacity="' + op + '"/>';
        else back += '<path d="M' + x + ' ' + y + ' q 3 -2 6 0" fill="none" stroke="' + (i % 2 ? c.accent : c.body2) + '" stroke-width="2" stroke-linecap="round" opacity="' + op + '"/>';
      }
    }
    const glow = '<ellipse cx="50" cy="' + (70 + bob) + '" rx="44" ry="30" fill="' + (p.glow || c.trim) + '" opacity=".22" filter="url(#blur-' + p.id + ')"/>';
    const shadow = '<ellipse cx="50" cy="93" rx="' + (p.species === "shellkin" ? 42 : 24) + '" ry="' + (p.species === "shellkin" ? 10 : 4.5) + '" fill="#0a0c1c" opacity=".28"/>';
    svg.innerHTML = '<defs><filter id="blur-' + p.id + '"><feGaussianBlur stdDeviation="6"/></filter></defs>' + L.defs + shadow +
      '<g opacity="' + alpha + '">' + glow + back +
      '<g transform="' + body + '">' + L.layers.map(([n, s]) => '<g transform="' + own(n) + '">' + s + '</g>').join("") + '</g>' +
      front + '</g>';
  }
}`;

const total = Math.round(SECONDS * FPS);
for (let i = 0; i < total; i++) {
  await page.evaluate(`(${frameFn})(${i / FPS})`);
  await page.screenshot({
    path: `${outDir}/frames/f${String(i).padStart(4, "0")}.png`,
  });
}
await browser.close();

execFileSync("ffmpeg", [
  "-y",
  "-loglevel",
  "error",
  "-framerate",
  String(FPS),
  "-i",
  `${outDir}/frames/f%04d.png`,
  "-c:v",
  "libx264",
  "-pix_fmt",
  "yuv420p",
  "-crf",
  "26",
  `${outDir}/mythic-motion.mp4`,
]);
// A strip: one frame from each phase, twice.
const pick = [0.4, 0.9, 1.6, 2.6, 3.9, 4.3, 5.4, 6.2].map((s) =>
  Math.min(total - 1, Math.round(s * FPS)),
);
execFileSync("python3", [
  "-c",
  `
import sys
from PIL import Image
fr=[Image.open(f"${outDir}/frames/f{i:04d}.png").convert("RGB") for i in [${pick.join(",")}]]
w,h=fr[0].size
cols=2
out=Image.new("RGB",(w*cols,h*((len(fr)+1)//cols)),"#11142a")
for k,im in enumerate(fr): out.paste(im,((k%cols)*w,(k//cols)*h))
out=out.resize((out.width*3//4,out.height*3//4),Image.LANCZOS)
out.save("${outDir}/mythic-motion-strip.webp","WEBP",quality=82,method=6)
`,
]);
if (process.env.KEEP_FRAMES !== "1")
  rmSync(`${outDir}/frames`, { recursive: true });
console.log(`${outDir}/mythic-motion.mp4, ${outDir}/mythic-motion-strip.webp`);
