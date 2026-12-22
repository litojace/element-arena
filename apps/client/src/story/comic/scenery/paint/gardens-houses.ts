/**
 * What was built on Inkwell Gardens' hill (gardens-hill.ts): the teahouse,
 * the Lantern Yard's wall with its gate, the bridge over the pond.
 */
import { FRAME } from "../vale-frame";
import { clamp01, css, ink, mix, rng, tone, trace, type Ctx } from "./brush";
import { GARDEN } from "./gardens-palette";
import { paperScreen, stoneBlock, tileRoof, timber } from "./gardens-build";
import { CREST, POND, across, at, type Bend } from "./gardens-hill";
import type { Garden } from "./gardens-lamps";
import { glowPoint, paperLantern, stoneLantern } from "./gardens-lanterns";
import { CHERRY, EVERGREEN, cloudTree } from "./gardens-plants";
import type { Lamp } from "./night";

const { w: W } = FRAME;

// ─────────────────────────────── buildings ───

/** The teahouse: a long low house with its roof well over the veranda. */
export function teahouse(c: Ctx, lamps: Garden) {
  const z = 1.44,
    k = 1 / z;
  const [x0, y] = at(across(0.145, z), z),
    [x1] = at(across(0.345, z), z);
  const u = 100 * k;
  const w = x1 - x0;
  const burn = (...l: Lamp[]) => lamps.add("middle", ...l);
  // The stone footing and the veranda's boards.
  stoneBlock(
    c,
    [
      [x0 - u * 0.1, y - u * 0.16],
      [x1 + u * 0.1, y - u * 0.16],
      [x1 + u * 0.14, y],
      [x0 - u * 0.14, y],
    ],
    4,
    -0.05,
    0.14,
  );
  // The wall behind the veranda, in its own shade, with its paper screens.
  const wallTop = y - u * 1.3,
    floor = y - u * 0.3;
  trace(c, [
    [x0 + u * 0.12, wallTop],
    [x1 - u * 0.12, wallTop],
    [x1 - u * 0.12, floor],
    [x0 + u * 0.12, floor],
  ]);
  c.fillStyle = css(tone(GARDEN.plasterShade, -0.12));
  c.fill();
  const bays = 7,
    bw = (w - u * 0.24) / bays;
  for (let i = 0; i < bays; i++) {
    const bx = x0 + u * 0.12 + i * bw;
    if (i === 3) {
      // The way in, a short cloth hanging over it.
      c.fillStyle = css(GARDEN.timberDeep);
      c.fillRect(bx + 5, wallTop + u * 0.1, bw - 10, floor - wallTop - u * 0.1);
      burn(
        paperScreen(
          c,
          bx + bw * 0.24,
          floor - u * 0.62,
          bw * 0.52,
          u * 0.62,
          2,
          3,
          0.7,
        ),
      );
      for (let f = 0; f < 3; f++) {
        const fx = bx + 6 + (f * (bw - 12)) / 3;
        trace(c, [
          [fx, wallTop + u * 0.1],
          [fx + (bw - 12) / 3 - 2, wallTop + u * 0.1],
          [fx + (bw - 12) / 3 - 3, wallTop + u * 0.42],
          [fx + 1, wallTop + u * 0.44],
        ]);
        c.fillStyle = css(
          mix(GARDEN.maple, GARDEN.mapleDeep, f % 2 ? 0.35 : 0.1),
        );
        c.fill();
        ink(c, 1.3, 0.7);
      }
    } else
      burn(
        paperScreen(
          c,
          bx + 5,
          wallTop + u * 0.16,
          bw - 10,
          floor - wallTop - u * 0.2,
          3,
          4,
          0.6,
        ),
      );
  }
  timber(
    c,
    [
      [x0 - u * 0.02, floor],
      [x1 + u * 0.02, floor],
      [x1 + u * 0.06, floor + u * 0.14],
      [x0 - u * 0.06, floor + u * 0.14],
    ],
    1.8,
    0.25,
  );
  for (let i = 0; i <= bays; i++) {
    const px = x0 + u * 0.06 + (i * (w - u * 0.12)) / bays;
    timber(
      c,
      [
        [px - u * 0.045, wallTop - u * 0.05],
        [px + u * 0.045, wallTop - u * 0.05],
        [px + u * 0.045, floor + 2],
        [px - u * 0.045, floor + 2],
      ],
      1.5,
    );
  }
  // Shade under the eaves, then the roof over it all.
  const eaves = y - u * 1.18;
  const shade = c.createLinearGradient(0, eaves, 0, eaves + u * 0.42);
  shade.addColorStop(0, css(GARDEN.timberDeep, 0.6));
  shade.addColorStop(1, css(GARDEN.timberDeep, 0));
  c.fillStyle = shade;
  c.fillRect(x0, eaves, w, u * 0.42);
  tileRoof(c, x0 - u * 0.46, x1 + u * 0.46, eaves, u * 0.98, 6, 0.13);
  // A little upper roof over the middle room.
  const mx = (x0 + x1) / 2,
    ub = eaves - u * 0.92;
  c.fillStyle = css(GARDEN.plasterShade);
  c.fillRect(mx - w * 0.19, ub - u * 0.42, w * 0.38, u * 0.46);
  for (const dx of [-0.15, -0.045, 0.06])
    burn(
      paperScreen(c, mx + w * dx, ub - u * 0.36, w * 0.09, u * 0.32, 3, 2, 0.5),
    );
  tileRoof(c, mx - w * 0.27, mx + w * 0.27, ub - u * 0.36, u * 0.6, 7, 0.17);
  // Two paper lanterns from the eaves by the door.
  for (const dx of [-0.13, 0.13])
    burn(paperLantern(c, mx + w * dx, eaves - 3, u * 0.12, GARDEN.lanterns[1]));
}

/** The Lantern Yard's wall along the crest, its gate and its niches. */
export function yardWall(c: Ctx, lamps: Garden) {
  const [x0, y] = at(across(0.23, CREST), CREST),
    [x1] = at(across(0.68, CREST), CREST);
  const h = 62,
    gate = W * 0.43;
  // Tree tops inside, over the wall.
  for (const [p, hh, crown, s] of [
    [0.27, 130, EVERGREEN, 1],
    [0.335, 150, CHERRY, 2],
    [0.52, 140, EVERGREEN, 3],
    [0.585, 155, CHERRY, 4],
    [0.645, 125, EVERGREEN, 5],
  ] as const)
    cloudTree(c, W * p, y - 6, hh, 80 + s, crown, s % 2 ? 1 : -1);
  const course = 4;
  for (let j = 0; j < course; j++) {
    const r = rng(40 + j);
    for (let x = x0 - (j % 2) * 18; x < x1;) {
      const w = 26 + r() * 24;
      const a = Math.max(x0, x),
        b = Math.min(x1, x + w);
      if (b > a + 2 && !(b > gate - 40 && a < gate + 40))
        stoneBlock(
          c,
          [
            [a, y - ((j + 1) * h) / course],
            [b, y - ((j + 1) * h) / course],
            [b, y - (j * h) / course],
            [a, y - (j * h) / course],
          ],
          Math.round(x) + j * 9,
          0.02 + j * 0.03,
          0.1,
          1,
        );
      x += w;
    }
  }
  // Coping tiles along the top.
  for (const [a, b] of [
    [x0 - 6, gate - 38],
    [gate + 38, x1 + 6],
  ])
    tileRoof(c, a, b, y - h + 5, 20, 8, 0.012);
  // Niches with a small lamp each.
  for (const p of [0.5, 0.55, 0.6, 0.65]) {
    const nx = W * p,
      ny = y - h * 0.3;
    c.beginPath();
    c.moveTo(nx - 8, ny);
    c.lineTo(nx - 8, ny - 14);
    c.quadraticCurveTo(nx, ny - 26, nx + 8, ny - 14);
    c.lineTo(nx + 8, ny);
    c.closePath();
    c.fillStyle = css(GARDEN.stoneDeep);
    c.fill();
    ink(c, 1.3, 0.8);
    lamps.add("far", glowPoint(nx, ny - 7, 6, 0.5));
  }
  // Ivy falling over it here and there.
  const r = rng(77);
  for (let i = 0; i < 16; i++) {
    const ix = x0 + r() * (x1 - x0);
    if (Math.abs(ix - gate) < 60) continue;
    for (let k = 0; k < 14; k++) {
      c.fillStyle = css(mix(GARDEN.hedgeDeep, GARDEN.hedgeLit, r() * 0.8));
      c.beginPath();
      c.arc(
        ix + (r() - 0.5) * 34,
        y - h + r() * h * 0.6,
        2.6 + r() * 2.4,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }
  // The gate: two posts, a round-topped timber door, its own small roof.
  for (const s of [-1, 1])
    stoneBlock(
      c,
      [
        [gate + s * 31 - 10, y - h * 1.35],
        [gate + s * 31 + 10, y - h * 1.35],
        [gate + s * 31 + 11, y + 2],
        [gate + s * 31 - 11, y + 2],
      ],
      90 + s,
      0.1,
      0.08,
      1.4,
    );
  for (let i = 0; i < 4; i++)
    timber(
      c,
      [
        [gate - 21 + i * 10.5, y - h * 1.2],
        [gate - 21 + (i + 1) * 10.5, y - h * 1.2],
        [gate - 21 + (i + 1) * 10.5, y],
        [gate - 21 + i * 10.5, y],
      ],
      1,
    );
  tileRoof(c, gate - 62, gate + 62, y - h * 1.28, 34, 9, 0.14);
  for (const s of [-1, 1]) {
    lamps.add("far", stoneLantern(c, gate + s * 74, y + 8, 46, 60 + s));
  }
}

/** The stone bridge over the lily pond, one low arch. */
export function bridge(c: Ctx) {
  const z = 1.3;
  const [x0, y] = at(POND.x - POND.rx * 1.06, z),
    [x1] = at(POND.x + POND.rx * 1.06, z);
  const mid = (x0 + x1) / 2,
    w = x1 - x0,
    rise = 62;
  const deck = (t: number, up = 0): Bend => [
    x0 + w * t,
    y - up - Math.sin(t * Math.PI) * rise,
  ];
  const N = 30;
  // Its reflection, dim, first.
  c.save();
  c.globalAlpha = 0.35;
  c.beginPath();
  for (let i = 0; i <= N; i++) {
    const [px, py] = deck(i / N);
    if (i) c.lineTo(px, 2 * y - py + 16);
    else c.moveTo(px, 2 * y - py + 16);
  }
  c.closePath();
  c.fillStyle = css(GARDEN.stoneDeep);
  c.fill();
  c.restore();
  // The arch's stones.
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n;
    const under = (t: number): Bend => {
      const s = clamp01((t - 0.14) / 0.72);
      return [x0 + w * t, y + 10 - Math.sin(s * Math.PI) * (rise * 0.78)];
    };
    stoneBlock(
      c,
      [deck(a), deck(b), under(b), under(a)],
      300 + i,
      -0.06,
      0.12,
      1.5,
    );
  }
  // The rail: posts with caps, and a lit handrail along them.
  const rail = 30;
  for (let i = 0; i <= 8; i++) {
    const [px, py] = deck(0.02 + (i / 8) * 0.96);
    stoneBlock(
      c,
      [
        [px - 5, py - rail - 7],
        [px + 5, py - rail - 7],
        [px + 5, py + 1],
        [px - 5, py + 1],
      ],
      330 + i,
      0.06,
      0.04,
      1.4,
    );
  }
  const top: Bend[] = [],
    low: Bend[] = [];
  for (let i = 0; i <= N; i++) {
    const t = 0.02 + (i / N) * 0.96;
    top.push(deck(t, rail));
    low.unshift(deck(t, rail - 7));
  }
  stoneBlock(c, [...top, ...low], 350, 0.25, 0.02, 1.5);
  return { mid, y };
}
