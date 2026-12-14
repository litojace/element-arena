// A motion prototype for the Mythical pet proposal
// (docs/pets/mythic-proposal/README.md). Each drafted skin's parts as the
// game draws them (petLayers), moved by the game's own rig (PetAnimator:
// every bone, the new ornament on `accTop` included), with the proposed
// aura, head sprites, signature and entrance drawn on top. Those four are
// prototypes: the game has none of them yet. Writes an mp4 and a strip.
//
//   npx tsx scripts/pets/mythic-motion.ts <outDir>          whole pets
//   HEAD=1 npx tsx scripts/pets/mythic-motion.ts <outDir>   head pieces, zoomed
//   PETS=<3 ids> NAME=<file name>: other skins (the Legendary drafts)
//
// Whole pets (seconds): entrance 0–1.2, idle 1.2–3.4, signature 3.4–5,
// running (side view) 5–6.6. Head pieces: idle 0–2.4, on the move 2.4–4.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { chromium } from "playwright";
import { PET_SKIN_BY_ID, PETS } from "../../packages/shared/src/pets";
import { petLayers, type PetView } from "../../apps/client/src/pets/pet-art";
import {
  PetAnimator,
  topMoveOf,
  topPivot,
} from "../../apps/client/src/pets/pet-rig";

const [, , outDir = "out"] = process.argv;
const HEAD = process.env.HEAD === "1";
const FPS = Number(process.env.FPS ?? 24);
const SECONDS = HEAD ? 4 : 6.6;
const W = 360;
const H = HEAD ? 270 : 360;
const NAME =
  process.env.NAME ?? (HEAD ? "mythic-head-motion" : "mythic-motion");
/** One skin a species, in this order (PETS=<ids> for others, e.g. the Legendaries). */
const IDS = process.env.PETS?.split(",") ?? [
  "pet-sproutling-aurora",
  "pet-quillpup-cometking",
  "pet-shellkin-leviathan",
];
/** Head mode: the box round each species' head piece (art units). */
const HEAD_BOX: Record<string, string> = {
  sproutling: "16 -5 68 51",
  quillpup: "22 -4 68 51",
  shellkin: "16 6 68 51",
};
mkdirSync(`${outDir}/frames`, { recursive: true });

const phaseAt = (t: number) =>
  HEAD
    ? t < 2.4
      ? "idle"
      : "moving"
    : t < 1.2
      ? "entrance"
      : t < 3.4
        ? "idle"
        : t < 5
          ? "signature"
          : "running";
const viewAt = (t: number): PetView =>
  phaseAt(t) === "running" ? "side" : "front3q";

const pets = IDS.map((id, i) => {
  const skin = PET_SKIN_BY_ID[id]!;
  const views = Object.fromEntries(
    (["front3q", "side"] as PetView[]).map((v) => [
      v,
      {
        ...petLayers(skin, `m${i}${v}`, v),
        pivot: topPivot(skin, v, [50, 50]),
      },
    ]),
  );
  return {
    id,
    name: skin.name,
    species: skin.species,
    flies: !!PETS[skin.species]?.flies,
    aura: skin.mythic?.aura,
    top: topMoveOf(skin),
    colors: skin.colors,
    glow: skin.glow,
    views,
    anim: new PetAnimator(skin, i + 1),
  };
});

const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({
  viewport: { width: W * 3, height: H + 40 },
});
await page.setContent(`<!doctype html><html><head><style>
  body{margin:0;background:#1d2140;font:bold 18px system-ui,sans-serif;color:#fff}
  .row{display:flex}
  .cell{width:${W}px;height:${H}px;background:radial-gradient(#3b4380,#1d2140);overflow:hidden}
  .cell svg{width:100%;height:100%}
  .names{display:flex;height:40px}.names div{width:${W}px;text-align:center;line-height:40px}
  #phase{position:absolute;left:8px;top:8px;font:13px system-ui;color:#aab;z-index:2}
</style></head><body><div id="phase"></div><div class="row" id="row"></div><div class="names" id="names"></div></body></html>`);
await page.evaluate(
  ({ pets, head, boxes }) => {
    const row = document.getElementById("row")!;
    const names = document.getElementById("names")!;
    (window as any).pets = pets;
    (window as any).head = head;
    for (const p of pets) {
      const box = head ? (boxes[p.id] ?? boxes[p.species]) : "-5 -10 110 110";
      row.insertAdjacentHTML(
        "beforeend",
        `<div class="cell"><svg viewBox="${box}" id="${p.id}"></svg></div>`,
      );
      names.insertAdjacentHTML("beforeend", `<div>${p.name}</div>`);
    }
  },
  {
    pets: pets.map(({ anim: _a, ...rest }) => rest),
    head: HEAD,
    boxes: {
      ...HEAD_BOX,
      // HEAD_BOXES=<id>=<viewBox>;... for pieces elsewhere on the pet.
      ...Object.fromEntries(
        (process.env.HEAD_BOXES ?? "")
          .split(";")
          .filter(Boolean)
          .map((e) => e.split("=") as [string, string]),
      ),
    },
  },
);

// One frame at time t, for every pet (runs in the page). `rigs[i]` is that
// pet's view and each bone's matrix from the game's rig this frame.
const frameFn = `
(t, phase, rigs) => {
  const TAU = Math.PI * 2;
  document.getElementById("phase").textContent = "prototype · " + phase + " · " + t.toFixed(2) + " s";
  const ease = (q) => 1 - Math.pow(1 - Math.min(1, Math.max(0, q)), 3);
  const mat = (m) => m ? "matrix(" + m.map((v) => v.toFixed(4)).join(" ") + ")" : "";
  const star4 = (x, y, r, fill, op) => '<path d="M' + x + ' ' + (y - r) + ' L ' + (x + r * .28) + ' ' + (y - r * .28) + ' L ' + (x + r) + ' ' + y + ' L ' + (x + r * .28) + ' ' + (y + r * .28) + ' L ' + x + ' ' + (y + r) + ' L ' + (x - r * .28) + ' ' + (y + r * .28) + ' L ' + (x - r) + ' ' + y + ' L ' + (x - r * .28) + ' ' + (y - r * .28) + ' Z" fill="' + fill + '" opacity="' + op.toFixed(3) + '"/>';
  window.pets.forEach((p, idx) => {
    const svg = document.getElementById(p.id);
    const rig = rigs[idx];
    const view = rig.view;
    const L = p.views[view];
    const c = p.colors;
    const moving = phase === "running" || phase === "moving";
    // ---- outer moves the rig doesn't make: entrance and signature ----
    let lift = 0, scale = 1, alpha = 1, tilt = 0;
    const e = ease(t / 1.0);
    if (phase === "entrance") {
      if (p.aura === "orbit-comet") { lift = -60 * (1 - e); alpha = Math.min(1, t / 0.5); }
      else if (p.aura === "orbit-fish") { lift = 18 * (1 - e); alpha = Math.min(1, t / 0.6); }
      else { scale = 0.6 + 0.4 * e; alpha = Math.min(1, t / 0.4); }
    }
    const s = phase === "signature" ? (t - 3.4) / 1.6 : -1;
    const sig = s >= 0 ? Math.sin(Math.PI * s) : 0;
    if (p.aura === "orbit-comet" && s >= 0) tilt = -8 * sig;
    if (p.aura === "orbit-fish" && s >= 0) lift = -2 * sig;
    const hover = p.flies ? -3 : 0;
    const outer = "translate(50 92) rotate(" + tilt + ") scale(" + scale + ") translate(-50 " + (-92 + lift + hover) + ")";
    // ---- each layer on its bone (the game's rig), plus the veil's ripple ----
    const own = (name) => {
      let tf = mat(rig.mats[name]);
      if (name === "accBack" && p.species === "sproutling") {
        const sk = phase === "running" ? -8 + 3 * Math.sin(t * 7) : 4 * Math.sin(t * 1.8);
        tf += " translate(50 36) skewX(" + sk.toFixed(2) + ") translate(-50 -36)";
      }
      if (name === "accTop" && p.top === "bloom" && s >= 0) {
        const k = 1 + 0.2 * sig, [px, py] = L.pivot;
        tf += " translate(" + px + " " + py + ") scale(" + k + ") translate(" + (-px) + " " + (-py) + ")";
      }
      return tf;
    };
    let back = "", front = "", onTop = "";
    // ---- head sprites (proposal): a fixed few a frame, painted once each ----
    const [px, py] = L.pivot;
    if (p.top === "comet") {
      // Its tail streams: 3 streaks run back along it; 2 sparkles shed off
      // its end and fall behind.
      const dx = 30 / 32, dy = -11 / 32, run = moving ? 1.6 : 1;
      for (let i = 0; i < 3; i++) {
        const q = (t * 1.7 * run + i / 3) % 1;
        const x = px + dx * (5 + 24 * q), y = py + dy * (5 + 24 * q) + (i - 1) * 1.6;
        const len = 5 + 4 * run;
        onTop += '<path d="M' + x.toFixed(2) + ' ' + y.toFixed(2) + ' l ' + (dx * len).toFixed(2) + ' ' + (dy * len).toFixed(2) + '" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity="' + (Math.sin(Math.PI * q) * 0.9).toFixed(3) + '"/>';
      }
      for (let i = 0; i < 2; i++) {
        const q = (t * 0.9 + i / 2) % 1;
        const x = px + dx * (18 + 10 * i) + dx * 6 * q, y = py + dy * (18 + 10 * i) + 9 * q;
        front += star4(x, y, 1.8 * (1 - q * 0.6), i ? c.accent : "#fff", 1 - q);
      }
    } else if (p.top === "bloom") {
      // Light motes rise off the bloom; a glint runs up the middle ray.
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.5 + i / 3) % 1;
        const x = px + (i - 1) * 7 + Math.sin(t * 2 + i) * 2, y = py - 8 - 24 * q;
        const col = [c.trim, c.accent, c.body2 || c.trim][i];
        front += '<ellipse cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" rx="1.5" ry="1.1" fill="' + col + '" opacity="' + (Math.sin(Math.PI * q) * 0.95).toFixed(3) + '"/>';
      }
      const q = (t * 0.8) % 1;
      onTop += '<ellipse cx="' + px + '" cy="' + (py - 10 - 18 * q).toFixed(2) + '" rx=".9" ry="2.4" fill="#fff" opacity="' + (Math.sin(Math.PI * q) * 0.9).toFixed(3) + '"/>';
      back += '<circle cx="' + px + '" cy="' + (py - 8) + '" r="11" fill="' + c.trim + '" opacity="' + (0.18 + 0.1 * Math.sin(t * 2.4)).toFixed(3) + '" filter="url(#soft-' + p.id + ')"/>';
    } else if (p.top === "fan") {
      // Bubbles rise off the reef as the fan sways.
      const xs = [-14, 2, 15];
      for (let i = 0; i < 3; i++) {
        const q = (t * 0.55 + i / 3) % 1;
        const x = px + xs[i] + Math.sin(t * 3 + i) * 1.5, y = py - 2 - 26 * q;
        front += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + (1 + 1.2 * q).toFixed(2) + '" fill="#e6fbff" fill-opacity=".25" stroke="#e6fbff" stroke-width=".6" opacity="' + (Math.sin(Math.PI * q)).toFixed(3) + '"/>';
      }
    }
    // ---- the aura (proposal) ----
    const auraOn = phase !== "entrance" || t > 0.6;
    const comet = (x, y, ang, k) => {
      const tx = Math.cos(ang) * 15 * k, ty = Math.sin(ang) * 15 * k;
      return '<path d="M' + x + ' ' + y + ' L ' + (x - tx + ty * 0.25) + ' ' + (y - ty - tx * 0.25) + ' L ' + (x - tx - ty * 0.25) + ' ' + (y - ty + tx * 0.25) + ' Z" fill="' + c.accent + '" opacity=".75"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (3.6 * k) + '" fill="#fff" stroke="' + c.trim + '" stroke-width="1.4"/>';
    };
    const fish = (x, y, dir, col, k) =>
      '<g transform="translate(' + x + ' ' + y + ') scale(' + (dir * k) + ' ' + k + ')"><path d="M-4 0 C -2 -3 3 -3 4 0 C 3 3 -2 3 -4 0 Z M-4 0 L -7 -2.4 L -7 2.4 Z" fill="' + col + '" stroke="#0b2a33" stroke-width=".8"/><circle cx="2" cy="-.6" r=".7" fill="#0b2a33"/></g>';
    if (!window.head && auraOn) {
      if (p.aura === "orbit-comet") {
        const a = t * (s >= 0 ? 2.2 + 3 * sig : 2.2);
        const x = 50 + Math.cos(a) * 30, y = 30 + Math.sin(a) * 7;
        const piece = comet(x, y, a + Math.PI / 2, Math.sin(a) >= 0 ? 1 : 0.8);
        if (Math.sin(a) >= 0) front += piece; else back += '<g opacity=".7">' + piece + '</g>';
      }
      if (p.aura === "orbit-fish") {
        const cols = [c.trim, "#ff7aa8", c.accent];
        for (let i = 0; i < 3; i++) {
          const a = t * 1.3 + (i * TAU) / 3;
          const x = 50 + Math.cos(a) * (view === "side" ? 52 : 47), y = 62 + Math.sin(a) * 11 - (s >= 0 ? 10 * sig : 0);
          const piece = fish(x, y, -Math.sin(a) >= 0 ? -1 : 1, cols[i], Math.sin(a) >= 0 ? 1.6 : 1.2);
          if (Math.sin(a) >= 0) front += piece; else back += '<g opacity=".75">' + piece + '</g>';
        }
        if (s >= 0) back += '<ellipse cx="50" cy="93" rx="' + (20 + 40 * s) + '" ry="' + (4 + 8 * s) + '" fill="none" stroke="' + c.accent + '" stroke-width="1.6" opacity="' + (1 - s) + '"/>';
      }
      if (p.aura === "aurora-curtain") {
        // Soft curtains of light (one blurred picture in the game, painted
        // once): rays from a waving hem, fading upward.
        const bands = [c.accent, c.body, c.body2 || c.trim];
        const lift2 = s >= 0 ? sig : 0;
        let rays = "";
        for (let x = 6; x <= 94; x += 2) {
          const hem = 34 + 5 * Math.sin(x / 11 + t * 1.7) + 3 * Math.sin(x / 5 - t * 2.3);
          const h = 12 + 6 * Math.sin(x / 7 + t * 2.1) + 10 * lift2;
          const col = bands[Math.floor((((x / 30 + t * 0.4) % 3) + 3) % 3)];
          const op = (0.3 + 0.2 * Math.sin(x / 4 + t * 3)) * (1 + lift2) * (1 - Math.abs(x - 50) / 70);
          rays += '<path d="M' + x + ' ' + hem.toFixed(2) + ' L ' + x + ' ' + (hem - h).toFixed(2) + '" stroke="' + col + '" stroke-width="3.4" stroke-linecap="round" opacity="' + op.toFixed(3) + '"/>';
        }
        back += '<g filter="url(#soft-' + p.id + ')">' + rays + '</g>';
      }
    }
    if (phase === "entrance" && p.aura === "orbit-comet" && t < 1) {
      back += '<path d="M50 ' + (-50 + 80 * e) + ' L 50 ' + (-10 + 80 * e) + '" stroke="#fff" stroke-width="' + (3 * (1 - t) + 1) + '" stroke-linecap="round" opacity="' + (1 - t) + '"/>';
      if (t > 0.8) front += '<circle cx="50" cy="88" r="' + (10 + 60 * (t - 0.8)) + '" fill="none" stroke="#fff" stroke-width="1.5" opacity="' + (1 - t) * 5 + '"/>';
    }
    if (phase === "entrance" && p.aura === "orbit-fish")
      back += '<ellipse cx="50" cy="93" rx="' + (30 + 20 * e) + '" ry="' + (6 + 4 * e) + '" fill="' + c.accent + '" opacity="' + (0.35 * (1 - e)) + '"/>';
    if (phase === "running") {
      for (let i = 0; i < 4; i++) {
        const q = (t * 2 + i / 4) % 1;
        const x = 70 + q * 26, y = (p.flies ? 70 : 82) - q * 8 + (i % 2) * 4, op = (1 - q) * 0.9;
        if (p.aura === "orbit-comet") back += star4(x, y, 1.6, "#fff", op);
        else if (p.aura === "orbit-fish") back += '<circle cx="' + x + '" cy="' + (y - 4) + '" r="' + (1.2 + q * 1.4) + '" fill="none" stroke="#e6fbff" stroke-width=".7" opacity="' + op + '"/>';
        else back += '<path d="M' + x + ' ' + y + ' q 3 -2 6 0" fill="none" stroke="' + (i % 2 ? c.accent : c.body2) + '" stroke-width="2" stroke-linecap="round" opacity="' + op + '"/>';
      }
    }
    const glow = '<ellipse cx="50" cy="70" rx="44" ry="30" fill="' + (p.glow || c.trim) + '" opacity=".22" filter="url(#blur-' + p.id + ')"/>';
    const shadow = '<ellipse cx="50" cy="93" rx="' + (p.species === "shellkin" ? 42 : 24) + '" ry="' + (p.species === "shellkin" ? 10 : 4.5) + '" fill="#0a0c1c" opacity=".28"/>';
    const layers = L.layers.map(([n, svg]) => '<g transform="' + own(n) + '">' + svg + '</g>').join("");
    // Sprites that ride the ornament move with its bone.
    const riding = '<g transform="' + own("accTop") + '">' + onTop + '</g>';
    svg.innerHTML = '<defs><filter id="blur-' + p.id + '"><feGaussianBlur stdDeviation="6"/></filter><filter id="soft-' + p.id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter></defs>' + L.defs + shadow +
      '<g opacity="' + alpha + '">' + '<g transform="' + outer + '">' + glow + back + layers + riding + front + '</g></g>';
  });
}`;

const total = Math.round(SECONDS * FPS);
let lastView: PetView | undefined;
for (let i = 0; i < total; i++) {
  const t = i / FPS;
  const phase = phaseAt(t);
  const view = viewAt(t);
  const moving = phase === "running" || phase === "moving";
  const rigs = pets.map((p) => {
    if (view !== lastView) p.anim.reset(false, view);
    p.anim.step({
      dt: 1 / FPS,
      t,
      speed: moving ? 1.2 : 0,
      flip: false,
      airborne: p.flies,
      air: p.flies ? 1 : 0,
      flight: p.flies && moving ? 1 : 0,
      trick: null,
      trickP: 0,
      view,
    });
    return { view, mats: p.anim.matrices() };
  });
  lastView = view;
  await page.evaluate(
    ({ fn, t, phase, rigs }) => (0, eval)(fn)(t, phase, rigs),
    { fn: frameFn, t, phase, rigs },
  );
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
  `${outDir}/${NAME}.mp4`,
]);
// A strip: frames through each phase.
const picks = (
  HEAD
    ? [0.2, 0.6, 1.0, 1.4, 1.8, 2.6, 3.1, 3.6]
    : [0.4, 0.9, 1.6, 2.6, 3.9, 4.3, 5.4, 6.2]
).map((s) => Math.min(total - 1, Math.round(s * FPS)));
execFileSync("python3", [
  "-c",
  `
from PIL import Image
fr=[Image.open(f"${outDir}/frames/f{i:04d}.png").convert("RGB") for i in [${picks.join(",")}]]
w,h=fr[0].size
cols=2
out=Image.new("RGB",(w*cols,h*((len(fr)+1)//cols)),"#11142a")
for k,im in enumerate(fr): out.paste(im,((k%cols)*w,(k//cols)*h))
out=out.resize((out.width*3//4,out.height*3//4),Image.LANCZOS)
out.save("${outDir}/${NAME}-strip.webp","WEBP",quality=82,method=6)
`,
]);
if (process.env.KEEP_FRAMES !== "1")
  rmSync(`${outDir}/frames`, { recursive: true });
console.log(`${outDir}/${NAME}.mp4, ${outDir}/${NAME}-strip.webp`);
