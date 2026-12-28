/**
 * Inkwell Gardens' lanterns, by daylight colours: stone ones, paper ones,
 * strings of them, the small flame in a wall's niche. Each hands back its
 * Lamp (night.ts), so it can burn; unlit, its paper is only paper.
 */
import { css, hash01, ink, mix, tone, type Ctx, type RGB } from "./brush";
import { GARDEN } from "./gardens-palette";
import { litPaper, stoneBlock, stoneGrain, type Pt } from "./gardens-build";
import type { Lamp } from "./night";

/**
 * A stone garden lantern, its foot at (x, y), `h` tall: a base, a post, a
 * platform, the firebox with its paper window, a roof with turned-up
 * corners and a round finial, moss where rain sits.
 */
export function stoneLantern(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
): Lamp {
  const s = h / 100;
  const box = (
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    taper = 0,
  ): Pt[] => [
    [x + x0 * s + taper * s, y - y1 * s],
    [x + x1 * s - taper * s, y - y1 * s],
    [x + x1 * s, y - y0 * s],
    [x + x0 * s, y - y0 * s],
  ];
  const line = h > 90 ? 2 : 1.4;
  stoneBlock(c, box(-20, 0, 20, 8), seed, -0.05, 0.12, line);
  stoneBlock(c, box(-15, 8, 15, 14, 2), seed + 1, 0.05, 0.06, line);
  stoneBlock(c, box(-7, 14, 7, 46, 1), seed + 2, 0, 0.04, line);
  stoneBlock(c, box(-17, 46, 17, 53, -2), seed + 3, 0.1, 0.08, line);
  stoneBlock(c, box(-13, 53, 13, 77), seed + 4, -0.05, 0, line);
  // The window: paper behind a cross of stone, dark while nobody lights it.
  const win = { x: x - 8.5 * s, y: y - 74 * s, w: 17 * s, h: 18 * s };
  c.fillStyle = css(GARDEN.paperShade);
  c.fillRect(win.x, win.y, win.w, win.h);
  const inside = c.createLinearGradient(0, win.y, 0, win.y + win.h);
  inside.addColorStop(0, css(GARDEN.stoneDeep, 0.75));
  inside.addColorStop(1, css(GARDEN.stoneDeep, 0.25));
  c.fillStyle = inside;
  c.fillRect(win.x, win.y, win.w, win.h);
  const bars = (g: Ctx) => {
    g.beginPath();
    g.rect(win.x, win.y, win.w, win.h);
    g.moveTo(x, win.y);
    g.lineTo(x, win.y + win.h);
    g.moveTo(win.x, win.y + win.h * 0.45);
    g.lineTo(win.x + win.w, win.y + win.h * 0.45);
    ink(g, line, 0.85);
  };
  bars(c);
  // The roof, its corners turned up.
  const roof = () => {
    c.beginPath();
    c.moveTo(x - 27 * s, y - 83 * s);
    c.quadraticCurveTo(x - 16 * s, y - 80 * s, x - 7 * s, y - 95 * s);
    c.lineTo(x + 7 * s, y - 95 * s);
    c.quadraticCurveTo(x + 16 * s, y - 80 * s, x + 27 * s, y - 83 * s);
    c.quadraticCurveTo(x + 22 * s, y - 75 * s, x, y - 75 * s);
    c.quadraticCurveTo(x - 22 * s, y - 75 * s, x - 27 * s, y - 83 * s);
    c.closePath();
  };
  roof();
  c.fillStyle = css(GARDEN.stone);
  c.fill();
  roof();
  stoneGrain(
    c,
    { x: x - 27 * s, y: y - 96 * s, w: 54 * s, h: 22 * s },
    seed + 5,
    0.12,
    0.16,
  );
  roof();
  ink(c, line, 0.8);
  c.beginPath();
  c.ellipse(x, y - 98 * s, 4 * s, 5 * s, 0, 0, Math.PI * 2);
  c.fillStyle = css(tone(GARDEN.stone, 0.15));
  c.fill();
  ink(c, line, 0.75);
  return {
    x,
    y: y - 65 * s,
    reach: 150 * s,
    pool: { x, y: y + 2 * s, rx: 230 * s, ry: 78 * s },
    power: 1,
    halo: 95 * s,
    shine: (g) => {
      litPaper(g, win.x, win.y, win.w, win.h, 0.6);
      bars(g);
    },
  };
}

/** A round paper lantern hanging from (x, y), `r` its radius. */
export function paperLantern(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  col: RGB,
): Lamp {
  const cy = y + r * 1.35;
  const body = (g: Ctx) => {
    g.beginPath();
    g.ellipse(x, cy, r, r * 1.08, 0, 0, Math.PI * 2);
  };
  const trim = (g: Ctx) => {
    // Its bamboo ribs, its caps, its tassel hanging plumb.
    const seen = r > 9;
    g.save();
    body(g);
    g.clip();
    for (let k = -2; k <= 2; k++) {
      g.beginPath();
      g.ellipse(
        x,
        cy + k * r * 0.36 - r * 0.1,
        r * Math.sqrt(1 - (k * 0.33) ** 2),
        r * 0.16,
        0,
        0,
        Math.PI,
      );
      ink(g, seen ? 1 : 0.7, 0.3);
    }
    g.restore();
    body(g);
    ink(g, seen ? 1.8 : 1.1, 0.7);
    g.fillStyle = css(GARDEN.cord);
    g.fillRect(x - r * 0.42, cy - r * 1.18, r * 0.84, r * 0.2);
    g.fillRect(x - r * 0.42, cy + r * 0.98, r * 0.84, r * 0.2);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, cy - r * 1.1);
    g.moveTo(x, cy + r * 1.1);
    g.lineTo(x, cy + r * 1.7);
    ink(g, 1.1, 0.8);
  };
  // Out, its paper is thin and gray, a ghost of its colour: only a flame
  // behind it brings the colour up.
  const out = mix(col, GARDEN.stoneShade, 0.78);
  const paper = c.createRadialGradient(
    x - r * 0.35,
    cy - r * 0.4,
    r * 0.1,
    x,
    cy,
    r * 1.15,
  );
  paper.addColorStop(0, css(tone(out, 0.22)));
  paper.addColorStop(0.6, css(out));
  paper.addColorStop(1, css(tone(out, -0.35)));
  body(c);
  c.fillStyle = paper;
  c.fill();
  trim(c);
  return {
    x,
    y: cy,
    reach: r * 6,
    power: 0.55,
    halo: r * 4.2,
    shine: (g) => {
      const fire = g.createRadialGradient(x, cy + r * 0.2, 0, x, cy, r * 1.1);
      fire.addColorStop(0, css(GARDEN.flame));
      fire.addColorStop(0.45, css(mix(col, GARDEN.flame, 0.45)));
      fire.addColorStop(1, css(tone(col, -0.05)));
      body(g);
      g.fillStyle = fire;
      g.fill();
      trim(g);
    },
  };
}

/** Where a cord hung from a to b, `sag` slack, runs at t. */
const hang = (a: Pt, b: Pt, sag: number, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t),
];

/** A cord between two fixings with `n` paper lanterns hanging plumb from it. */
export function lanternString(
  c: Ctx,
  a: Pt,
  b: Pt,
  sag: number,
  n: number,
  r: number,
  seed: number,
): Lamp[] {
  c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const [x, y] = hang(a, b, sag, i / 24);
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  ink(c, r > 9 ? 1.8 : 1.2, 0.85);
  const lamps: Lamp[] = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = hang(a, b, sag, (i + 0.7) / (n + 0.4));
    const col = GARDEN.lanterns[(i * 2 + seed) % GARDEN.lanterns.length];
    lamps.push(paperLantern(c, x, y, r * (0.9 + hash01(i, seed) * 0.2), col));
  }
  return lamps;
}

/** A small flame in a niche, drawn as nothing until it is lit. */
export const glowPoint = (
  x: number,
  y: number,
  r: number,
  power: number,
): Lamp => ({
  x,
  y,
  reach: r * 8,
  power,
  halo: r * 6,
  shine: (g) => {
    const f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, css(GARDEN.flame));
    f.addColorStop(0.5, css(GARDEN.amber));
    f.addColorStop(1, css(GARDEN.amber, 0));
    g.fillStyle = f;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  },
});
