/**
 * What Astrabun sees in the telescope (chapter 4, "Nice View"): the moon,
 * close, its pale dust and its craters. On it, very small, a mochi mallet
 * leaning on a rock, and beside it a round mark in the dust where somebody
 * used to sit. Round it the dark of the tube.
 */
import { FRAME } from "../vale-frame";
import {
  blob,
  bloom,
  css,
  fbm,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { form, solid } from "./heights-form";
import { HEIGHTS, NIGHT, type HeightsLight } from "./heights-light";

const { w: W, h: H } = FRAME;
const TAU = Math.PI * 2;
/** The round field of view. */
const VIEW = { x: W / 2, y: H / 2, r: 436 } as const;
/** The moon's edge: part of a great circle. */
const LIMB = { x: W / 2 - 160, y: 1770, r: 1370 } as const;
const limbAt = (x: number) =>
  LIMB.y - Math.sqrt(LIMB.r ** 2 - (x - LIMB.x) ** 2);

/** The moon's own colours, as in every sky here (heights-sky.ts). */
const DUST: RGB = [240, 228, 212];
const DUST_LIT: RGB = [255, 250, 234];
const DUST_SHADE: RGB = [170, 150, 172];
/** The sun rakes over it from the left. */
const SUN: HeightsLight = {
  ...NIGHT,
  side: -1,
  key: DUST_LIT,
  fill: [92, 78, 132],
};

/** Where they are: what the picture is about, in its very middle. */
const ROCK = { x: 1866, y: 560 } as const;
const SEAT = { x: 1728, y: 588 } as const;

export function eyepiece(c: Ctx) {
  c.fillStyle = css([12, 10, 24]);
  c.fillRect(0, 0, W, H);
  c.save();
  c.beginPath();
  c.arc(VIEW.x, VIEW.y, VIEW.r, 0, TAU);
  c.clip();
  const sky = c.createLinearGradient(0, VIEW.y - VIEW.r, 0, 460);
  sky.addColorStop(0, css([18, 18, 52]));
  sky.addColorStop(1, css([48, 42, 100]));
  c.fillStyle = sky;
  c.fillRect(VIEW.x - VIEW.r, 0, VIEW.r * 2, H);
  stars(c);
  moon(c);
  c.restore();
  // The tube's edge: soft, and dark before it.
  const edge = c.createRadialGradient(
    VIEW.x,
    VIEW.y,
    VIEW.r * 0.8,
    VIEW.x,
    VIEW.y,
    VIEW.r + 2,
  );
  edge.addColorStop(0, css([12, 10, 24], 0));
  edge.addColorStop(0.75, css([12, 10, 24], 0.34));
  edge.addColorStop(1, css([12, 10, 24], 1));
  c.fillStyle = edge;
  c.fillRect(VIEW.x - VIEW.r - 4, 0, VIEW.r * 2 + 8, H);
  // Brass, just catching the light round it.
  c.beginPath();
  c.arc(VIEW.x, VIEW.y, VIEW.r + 3, 0, TAU);
  c.lineWidth = pen(11.6);
  const brass = c.createLinearGradient(VIEW.x - VIEW.r, 0, VIEW.x + VIEW.r, H);
  brass.addColorStop(0, css(HEIGHTS.gold, 0.8));
  brass.addColorStop(0.5, css(HEIGHTS.goldDeep, 0.55));
  brass.addColorStop(1, css(HEIGHTS.goldDeep, 0.25));
  c.strokeStyle = brass;
  c.stroke();
}

function stars(c: Ctx) {
  const r = rng(601);
  for (let i = 0; i < 90; i++) {
    const x = VIEW.x + (r() - 0.5) * VIEW.r * 2,
      y = r() * 440,
      s = 1 + r() * 1.8;
    if (r() > 0.9) blob(c, x, y, 11, 11, [232, 226, 255], 0.4);
    c.beginPath();
    c.arc(x, y, s, 0, TAU);
    c.fillStyle = css([240, 234, 255], 0.5 + r() * 0.5);
    c.fill();
  }
}

interface Crater {
  x: number;
  y: number;
  rx: number;
}
/** Flatter the nearer the edge: it is seen from the side there. */
const flat = (y: number) => 0.16 + ((y - 400) / 500) * 0.3;
const CRATERS: readonly Crater[] = [
  { x: 1500, y: 470, rx: 62 },
  { x: 2040, y: 520, rx: 62 },
  { x: 1906, y: 452, rx: 30 },
  { x: 1580, y: 690, rx: 128 },
  { x: 2090, y: 660, rx: 96 },
  { x: 1900, y: 800, rx: 150 },
  { x: 1640, y: 446, rx: 28 },
  { x: 1790, y: 708, rx: 26 },
  { x: 1468, y: 586, rx: 36 },
];

function moon(c: Ctx) {
  // Its light on the dark just over the edge.
  bloom(c, VIEW.x, limbAt(VIEW.x) + 30, 620, 130, DUST_LIT, 0.32);
  c.save();
  c.beginPath();
  c.arc(LIMB.x, LIMB.y, LIMB.r, 0, TAU);
  c.fillStyle = css(DUST);
  c.fill();
  c.clip();
  texture(c, VIEW.x - VIEW.r, 380, VIEW.r * 2, H - 380, 2, (x, y) => {
    const f = flat(y) * 3;
    const seas = fbm(x / 230, y / (90 * f), 611, 3);
    const dust = fbm(x / 26, y / (13 * f), 613, 3) - 0.5;
    let col = mix(DUST_LIT, DUST, 0.5 + (y - 400) / 900);
    col = mix(col, DUST_SHADE, Math.max(0, seas - 0.5) * 1.5);
    col = tone(col, dust * 0.22);
    return [...col, 255];
  });
  CRATERS.forEach((k) => crater(c, k));
  pebbles(c);
  seat(c);
  leaning(c);
  c.restore();
  c.beginPath();
  c.arc(LIMB.x, LIMB.y, LIMB.r, 0, TAU);
  ink(c, 2.2, 0.4);
}

/** A bowl in the dust: its near wall lit by the low sun, its far one dark. */
function crater(c: Ctx, { x, y, rx }: Crater) {
  const ry = rx * flat(y);
  const oval = (dx: number, dy: number, k: number) => {
    c.beginPath();
    c.ellipse(x + dx, y + dy, rx * k, ry * k, 0, 0, TAU);
  };
  // The rim it threw up.
  oval(0, 0, 1.16);
  c.fillStyle = css(DUST_LIT, 0.55);
  c.fill();
  oval(0, 0, 1);
  const g = c.createLinearGradient(x - rx, 0, x + rx, 0);
  g.addColorStop(0, css([128, 108, 146]));
  g.addColorStop(0.5, css([190, 170, 184]));
  g.addColorStop(1, css([246, 234, 218]));
  c.fillStyle = g;
  c.fill();
  c.save();
  oval(0, 0, 1);
  c.clip();
  oval(rx * 0.12, ry * 0.3, 0.86);
  c.fillStyle = css(DUST, 0.34);
  c.fill();
  c.restore();
  oval(0, 0, 1);
  ink(c, 1.8, 0.34);
}

function pebbles(c: Ctx) {
  const r = rng(617);
  for (let i = 0; i < 46; i++) {
    const x = VIEW.x + (r() - 0.5) * VIEW.r * 1.9,
      y = 450 + r() ** 0.8 * 430,
      s = (2 + r() * 5) * (0.6 + (y - 430) / 500);
    if (Math.abs(x - 1800) < 150 && Math.abs(y - 570) < 60) continue;
    if (CRATERS.some((k) => Math.hypot(x - k.x, (y - k.y) * 3) < k.rx + 12))
      continue;
    blob(c, x + s * 1.6, y + s * 0.4, s * 2, s * 0.6, [92, 78, 132], 0.5);
    c.beginPath();
    c.ellipse(x, y, s, s * 0.72, 0, 0, TAU);
    c.fillStyle = css(mix(DUST_LIT, DUST_SHADE, 0.35));
    c.fill();
    ink(c, 1.3, 0.4);
  }
}

/** Where somebody sat for a long time: a round hollow, two heels before it. */
function seat(c: Ctx) {
  const { x, y } = SEAT;
  const dent = (dx: number, dy: number, rx: number, ry: number) => {
    c.beginPath();
    c.ellipse(x + dx, y + dy, rx + 4, ry + 2.4, 0, 0, TAU);
    c.fillStyle = css(DUST_LIT, 0.9);
    c.fill();
    c.beginPath();
    c.ellipse(x + dx, y + dy, rx, ry, 0, 0, TAU);
    const g = c.createLinearGradient(x + dx - rx, 0, x + dx + rx, 0);
    g.addColorStop(0, css([142, 122, 158]));
    g.addColorStop(0.6, css([198, 180, 190]));
    g.addColorStop(1, css([236, 222, 208]));
    c.fillStyle = g;
    c.fill();
    ink(c, 1.8, 0.45);
  };
  dent(0, 0, 40, 13);
  dent(-15, 24, 10, 5);
  dent(17, 24, 10, 5);
}

/** The other mallet, as it was left: its head in the dust, on its rock. */
function leaning(c: Ctx) {
  const { x, y } = ROCK;
  // One raking shade for the two of them.
  c.beginPath();
  c.moveTo(x - 30, y + 14);
  c.quadraticCurveTo(x + 90, y - 6, x + 214, y + 6);
  c.quadraticCurveTo(x + 120, y + 26, x - 30, y + 24);
  c.closePath();
  c.fillStyle = css([92, 78, 132], 0.5);
  c.fill();
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - 6, y + 12);
      for (const [dx, dy] of [
        [-9, -18],
        [2, -48],
        [24, -70],
        [45, -73],
        [66, -58],
        [84, -50],
        [97, -20],
        [102, 10],
      ])
        p.lineTo(x + dx, y + dy);
      p.quadraticCurveTo(x + 48, y + 26, x - 6, y + 12);
      p.closePath();
    },
    { x: x - 10, y: y - 74, w: 114, h: 96 },
    mix(DUST_SHADE, DUST, 0.35),
    SUN,
    { grain: 0.9, line: 2.4, seed: 621 },
  );
  // Its facets.
  c.beginPath();
  for (const facet of [
    [
      [45, -73],
      [52, -40],
      [40, -14],
      [48, 18],
    ],
    [
      [84, -50],
      [72, -28],
      [52, -40],
    ],
    [
      [72, -28],
      [82, 14],
    ],
  ])
    facet.forEach(([dx, dy], i) =>
      i ? c.lineTo(x + dx, y + dy) : c.moveTo(x + dx, y + dy),
    );
  ink(c, 1.8, 0.35);
  c.save();
  c.translate(x - 34, y + 14);
  // From the head in the dust up to its end against the rock's shoulder.
  c.rotate(0.6);
  solid(
    c,
    [
      [-5, -22],
      [5, -22],
      [4.4, -112],
      [-4.4, -112],
    ],
    HEIGHTS.woodLit,
    SUN,
    { line: 2.2, wood: "upright", grain: 0.7, cell: 1, seed: 623 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(-31, -30, 62, 34, 7);
    },
    { x: -31, y: -30, w: 62, h: 34 },
    [206, 150, 96],
    SUN,
    { line: 2.4, wood: 0, grain: 0.8, cell: 1, seed: 625 },
  );
  // Its bands, and a little dust that has settled on it.
  for (const bx of [-22, 17])
    solid(
      c,
      [
        [bx, -30],
        [bx + 5, -30],
        [bx + 5, 4],
        [bx, 4],
      ],
      HEIGHTS.woodDeep,
      SUN,
      { line: 1.2, grain: 0 },
    );
  c.restore();
}
