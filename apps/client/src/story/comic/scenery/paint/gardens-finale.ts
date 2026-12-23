/**
 * Things in chapter 3's last panels (docs/story/chapter-3.md on
 * claude/story-design), each a picture of its own over its scene:
 *
 * - `gardens-eight-arms` (panel 13): Shadopus's eight arms, a lit lantern
 *   on each, to stand behind the champion;
 * - `gardens-dusk` (panel 15): the bank of dusk clouds to the north;
 *   `gardens-yawn`: the lilac air that rolls out of it.
 */
import { creaturePalette } from "../../../../creature-palette";
import {
  bloom,
  clamp01,
  css,
  fbm,
  hex,
  ink,
  mix,
  rng,
  texture,
  valueNoise,
  type Ctx,
} from "./brush";
import { CUPS } from "./gardens-cup";
import { paperLantern } from "./gardens-lanterns";
import { GARDEN } from "./gardens-palette";
import { DEN_SCALE, type ScenePicture } from "./scene-picture";

type Pt = readonly [number, number];

// ── eight arms, eight lanterns ──
const ARMS = { w: 980, h: 660 };
const SHOULDER: Pt = [ARMS.w / 2, 560];
/** Where each arm's tip curls up to, the far ones first. */
const TIPS: readonly Pt[] = [
  [392, 74],
  [588, 74],
  [232, 128],
  [748, 128],
  [120, 250],
  [860, 250],
  [92, 416],
  [888, 416],
];
const LANTERN = 46;

/** Points down an arm from its shoulder to its tip, and how thick it is. */
function armTo([tx, ty]: Pt) {
  const [sx, sy] = SHOULDER;
  const side = Math.sign(tx - sx),
    out = Math.abs(tx - sx);
  // It leaves the body low and comes up under what it holds.
  const a: Pt = [sx + side * out * 0.62, sy + 44 - out * 0.05];
  const b: Pt = [tx + side * 34, ty + (sy - ty) * 0.5];
  return Array.from({ length: 121 }, (_, i) => {
    const t = i / 120,
      u = 1 - t;
    const on = (k: 0 | 1) =>
      u ** 3 * SHOULDER[k] +
      3 * u * u * t * a[k] +
      3 * u * t * t * b[k] +
      t ** 3 * [tx, ty][k];
    return { x: on(0), y: on(1), r: 27 * u ** 0.75 + 7 };
  });
}

function eightArms(c: Ctx) {
  const { light, mid, dark, glow } = creaturePalette.shadopus;
  const [pale, skin, deep, rim] = [light, mid, dark, glow].map(hex);
  const dot = (x: number, y: number, r: number, col: string) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = col;
    c.fill();
  };
  // The air each lantern lights, under every arm.
  for (const [x, y] of TIPS)
    bloom(c, x, y + LANTERN * 1.3, 92, 92, GARDEN.amber, 0.5);
  for (const tip of TIPS) {
    const arm = armTo(tip),
      side = Math.sign(tip[0] - SHOULDER[0]);
    for (const p of arm) dot(p.x, p.y, p.r + 2.4, css(deep));
    // Lit from its lantern down: warmer and paler toward the tip.
    arm.forEach((p, i) => {
      const near = (i / arm.length) ** 3;
      dot(p.x, p.y, p.r, css(mix(mix(skin, deep, 0.34), skin, near)));
    });
    arm.forEach((p, i) => {
      const near = (i / arm.length) ** 3;
      dot(
        p.x - side * p.r * 0.26,
        p.y - p.r * 0.26,
        p.r * 0.56,
        css(
          mix(mix(skin, pale, 0.12), mix(pale, GARDEN.amber, 0.3), near),
          0.5,
        ),
      );
    });
    // Suckers down its under side.
    for (let i = 26; i < 114; i += 8) {
      const p = arm[i],
        q = arm[i + 2];
      const long = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const nx = (-(q.y - p.y) / long) * side,
        ny = ((q.x - p.x) / long) * side;
      dot(
        p.x + nx * p.r * 0.6,
        p.y + ny * p.r * 0.6,
        p.r * 0.26,
        css(deep, 0.7),
      );
      dot(
        p.x + nx * p.r * 0.6,
        p.y + ny * p.r * 0.6,
        p.r * 0.19,
        css(rim, 0.9),
      );
    }
  }
  TIPS.forEach(([x, y], i) => {
    const cols = GARDEN.lanterns;
    paperLantern(c, x, y, LANTERN, cols[i % cols.length]).shine(c);
    // The tip hooked through its cord.
    c.beginPath();
    c.arc(x, y + 1, 8.5, 0, Math.PI * 2);
    c.fillStyle = css(mix(skin, pale, 0.3));
    c.fill();
    ink(c, 1.8, 0.8);
  });
}

// ── dusk from the north ──
const DUSK_BOX = { w: 2700, h: 420 };

/** A heap of cloud: round billows, each lit on top, in rows to the front. */
interface Billow {
  x: number;
  y: number;
  r: number;
}

/** One row of the bank: big billows in its middle, small ones on them. */
function billowRow(seed: number, foot: number, size: number): Billow[] {
  const r = rng(seed);
  const out: Billow[] = [];
  for (let x = 40; x < DUSK_BOX.w - 40; x += size * (0.5 + r() * 0.5)) {
    const heap = Math.max(0.16, 1 - Math.abs(x / DUSK_BOX.w - 0.5) * 1.9);
    const big = size * (0.55 + r() * 0.5) * (0.45 + heap * 0.65);
    const y = foot - heap * size * 0.5;
    out.push({ x, y, r: big });
    for (let k = 0; k < 4; k++) {
      const a = -Math.PI * (0.12 + r() * 0.76);
      out.push({
        x: x + Math.cos(a) * big * 0.8,
        y: y + Math.sin(a) * big * 0.75,
        r: big * (0.28 + r() * 0.26),
      });
    }
  }
  return out;
}

/**
 * Height of the billows over a spot, 0 where there is only sky. They melt
 * into each other where they meet (a fourth-power sum, no crease).
 */
function heightOf(row: readonly Billow[], x: number, y: number) {
  let sum = 0;
  for (const b of row) {
    const d = ((x - b.x) ** 2 + (y - b.y) ** 2) / (b.r * b.r);
    if (d < 1) sum += ((1 - d) * b.r) ** 4;
  }
  return sum ** 0.25;
}

function dusk(c: Ctx) {
  const rows = [
    { row: billowRow(3, 236, 138), low: "#43357c", lit: "#8b74c6" },
    { row: billowRow(8, 285, 118), low: "#54418f", lit: "#ab8fdc" },
    { row: billowRow(14, 345, 84), low: "#6a53a6", lit: "#d3b6f2" },
  ];
  for (const { row, low, lit } of rows) {
    const [deep, pale] = [hex(low), hex(lit)];
    texture(c, 0, 0, DUSK_BOX.w, DUSK_BOX.h, 3, (px, py) => {
      // The edges wander, so it is vapour and not balls.
      const x = px + (fbm(px / 34, py / 34, 21, 3) - 0.5) * 34,
        y = py + (fbm(px / 34, py / 34, 22, 3) - 0.5) * 30;
      const h = heightOf(row, x, y);
      if (!h) return [0, 0, 0, 0];
      // The moon stands high to one side of the bank.
      const toMoon = h - heightOf(row, x - 7, y - 10);
      const light = clamp01(0.3 + toMoon * 0.042);
      const below = clamp01((DUSK_BOX.h - py) / 150),
        ends = clamp01(Math.min(px, DUSK_BOX.w - px) / 260);
      return [...mix(deep, pale, light), clamp01(h / 34) * below * ends * 255];
    });
  }
}

/** Snoozaku's lilac (its raid's). */
const LILAC = hex("#c9a3ff");
const YAWN = { w: 1500, h: 760 };
/** A roll of air: bands that bow the way it goes, thick in the middle. */
function yawn(c: Ctx) {
  texture(c, 0, 0, YAWN.w, YAWN.h, 3, (x, y) => {
    const v = y / YAWN.h - 0.5;
    const bow = Math.cos(v * Math.PI) * 330;
    const u = (x - bow + fbm(x / 160, y / 90, 8, 3) * 90) / 900;
    const roll = clamp01(1 - Math.abs(u - 0.5) * 2);
    const bands =
      0.55 + 0.45 * Math.sin(u * 21 + valueNoise(x / 80, y / 40, 3));
    const ends = clamp01((0.5 - Math.abs(v)) * 3.2);
    const a = roll ** 1.4 * ends * bands * 0.9;
    const [r, g, b] = mix(LILAC, [255, 240, 255], bands * roll * 0.5);
    return [r, g, b, a * 255];
  });
}

const big = (
  box: { w: number; h: number },
  paint: ScenePicture["paint"],
): ScenePicture => ({ ...box, scale: DEN_SCALE, paint });

export const FINALE: Record<string, ScenePicture> = {
  "gardens-eight-arms": { ...ARMS, paint: eightArms },
  ...CUPS,
  "gardens-dusk": big(DUSK_BOX, dusk),
  "gardens-yawn": big(YAWN, yawn),
};
