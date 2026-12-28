/**
 * What grows and stands round the Dojo's deck (dojo.ts): bamboo, and the
 * fence split from it. The Glare is east, so everything is lit from the
 * right, and has tanned there.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { PROM } from "./promenade-palette";

type Pt = readonly [number, number];
type Haze = (col: RGB) => RGB;

/** Light across a round stem at `u`, -1 its west edge to 1 its east. */
const round = (u: number) => 0.34 - Math.abs(u - 0.42) * 0.52;

/** One lance of a leaf hanging from (x, y) at `turn`, `long` px. */
function lance(c: Ctx, [x, y]: Pt, turn: number, long: number, col: RGB) {
  const tip: Pt = [x + Math.cos(turn) * long, y + Math.sin(turn) * long];
  const across: Pt = [
    -Math.sin(turn) * long * 0.11,
    Math.cos(turn) * long * 0.11,
  ];
  const mid: Pt = [x + (tip[0] - x) * 0.36, y + (tip[1] - y) * 0.36];
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(mid[0] + across[0], mid[1] + across[1], ...tip);
  c.quadraticCurveTo(mid[0] - across[0], mid[1] - across[1], x, y);
  c.fillStyle = css(col);
  c.fill();
  ink(c, 1, 0.42);
}

/** A twig off a joint at `from`, its leaves hanging in a fan. */
function spray(
  c: Ctx,
  from: Pt,
  way: number,
  long: number,
  haze: Haze,
  seed: number,
) {
  const r = rng(seed);
  const end: Pt = [from[0] + way * long, from[1] - long * (0.1 + r() * 0.3)];
  c.beginPath();
  c.moveTo(...from);
  c.quadraticCurveTo(from[0] + way * long * 0.5, from[1] - long * 0.42, ...end);
  ink(c, 1.8, 0.7);
  const n = 8;
  for (let i = 0; i < n; i++) {
    const t = 0.35 + (i / (n - 1)) * 0.65;
    const at: Pt = [
      from[0] + (end[0] - from[0]) * t,
      from[1] +
        (end[1] - from[1]) * t -
        long * 0.34 * Math.sin(Math.PI * t) * 0.8,
    ];
    const down = Math.PI / 2 - way * (0.25 + r() * 0.95);
    const col = mix(
      PROM.leaf,
      r() > 0.45 ? PROM.leafLit : PROM.leafDeep,
      r() * 0.75,
    );
    lance(
      c,
      at,
      down,
      long * (0.42 + r() * 0.26),
      haze(mix(col, PROM.leafTan, way > 0 ? r() * 0.55 : r() * 0.2)),
    );
  }
}

export interface Culm {
  x: number;
  foot: number;
  /** Where it leaves the picture, or ends. */
  top: number;
  /** Its thickness at the foot. */
  thick: number;
  /** How far its top stands east of its foot. */
  lean: number;
  seed: number;
}

/** One stem of bamboo: long joints, a pale bloom under each, twigs high up. */
export function culm(c: Ctx, haze: Haze, o: Culm) {
  const { foot, top, thick, seed } = o;
  const long = foot - top;
  const midAt = (y: number) => o.x + o.lean * ((foot - y) / long) ** 1.8;
  const half = (y: number) => (thick / 2) * (1 - ((foot - y) / long) * 0.3);
  // Its joints: short ones by the ground, longer higher.
  const joints: number[] = [];
  for (let y = foot - thick * 1.4, i = 0; y > top; i++) {
    joints.push(y);
    y -= thick * (2.7 + Math.min(2.2, i * 0.45) + hash01(i, seed) * 0.5);
  }
  const west: Pt[] = [],
    east: Pt[] = [];
  for (let y = foot; ; y = Math.max(top, y - 24)) {
    west.push([midAt(y) - half(y), y]);
    east.push([midAt(y) + half(y), y]);
    if (y <= top) break;
  }
  const outline = [...west, ...east.reverse()];
  const xs = outline.map(([x]) => x);
  const x0 = Math.min(...xs);
  trace(c, outline);
  grain(
    c,
    { x: x0, y: top, w: Math.max(...xs) - x0, h: long },
    1.25,
    (x, y) => {
      const u = (x - midAt(y)) / half(y);
      const above = joints.find((j) => j < y + 1) ?? top;
      const bloom = clamp01(1 - (y - above) / (thick * 0.7));
      let col = mix(
        PROM.leaf,
        PROM.leafLit,
        0.42 + (hash01(above, seed) - 0.5) * 0.3,
      );
      col = mix(col, PROM.leafTan, clamp01(u) * 0.42);
      col = tone(col, round(u) * 0.9);
      col = mix(col, PROM.marbleLit, bloom * 0.4);
      return haze(tone(col, (valueNoise(x / 2, y / 30, seed) - 0.5) * 0.14));
    },
  );
  trace(c, outline);
  ink(c, 1.9, 0.78);
  for (const y of joints) {
    // A ring standing a little proud, dark under its lip.
    const h = half(y) + 2.2;
    c.beginPath();
    c.ellipse(midAt(y), y, h, h * 0.24, 0, 0, Math.PI);
    ink(c, 2.1, 0.75);
    c.beginPath();
    c.ellipse(midAt(y), y - 3.4, h * 0.94, h * 0.22, 0, 0, Math.PI);
    ink(c, 1, 0.4);
  }
  joints.forEach((y, i) => {
    if (foot - y < long * 0.42) return;
    const way = (i + seed) % 2 ? 1 : -1;
    spray(
      c,
      [midAt(y) + way * half(y), y],
      way,
      thick * (2.7 + hash01(i, seed + 3) * 1.3),
      haze,
      seed * 31 + i,
    );
  });
}

/** Dark cord round a rail, knotted in front, its two ends hanging. */
function knot(c: Ctx, x: number, y: number) {
  c.beginPath();
  for (const k of [-1, 1]) {
    c.moveTo(x - 6 * k, y - 11);
    c.lineTo(x + 6 * k, y + 11);
  }
  ink(c, 3.4, 0.95);
  c.beginPath();
  c.moveTo(x - 1, y + 3);
  c.quadraticCurveTo(x - 7, y + 14, x - 5, y + 24);
  c.moveTo(x + 1, y + 3);
  c.quadraticCurveTo(x + 7, y + 12, x + 7, y + 20);
  ink(c, 2.2, 0.9);
}

/** A half stem laid level, its joints showing. */
function rail(
  c: Ctx,
  x0: number,
  x1: number,
  y: number,
  thick: number,
  seed: number,
) {
  const box = { x: x0, y: y - thick / 2, w: x1 - x0, h: thick };
  const path = () => {
    c.beginPath();
    c.roundRect(box.x, box.y, box.w, box.h, thick * 0.4);
  };
  path();
  grain(c, box, 1.25, (x, py) => {
    const v = (py - box.y) / thick;
    const col = mix(
      PROM.goldLit,
      PROM.leafTan,
      0.42 + (fbm(x / 160, 2, seed, 2) - 0.5) * 0.5,
    );
    return tone(col, 0.26 - Math.abs(v - 0.28) * 0.75);
  });
  path();
  ink(c, 1.8, 0.8);
  for (let x = x0 + 70 + hash01(1, seed) * 60, i = 0; x < x1 - 20; i++) {
    c.beginPath();
    c.ellipse(x, y, thick * 0.12, thick * 0.54, 0, -Math.PI / 2, Math.PI / 2);
    ink(c, 1.8, 0.7);
    x += 150 + hash01(i, seed + 5) * 60;
  }
}

/** A fence of split bamboo, close set, its rails tied on with cord. */
export function bambooFence(
  c: Ctx,
  o: { x0: number; x1: number; top: number; foot: number; seed: number },
) {
  const { x0, x1, top, foot, seed } = o;
  const wide = 17;
  const slat = (x: number) => Math.floor((x - x0) / wide);
  c.beginPath();
  c.rect(x0, top, x1 - x0, foot - top);
  grain(c, { x: x0, y: top, w: x1 - x0, h: foot - top }, 1.25, (x, y) => {
    const i = slat(x),
      u = ((x - x0) / wide - i) * 2 - 1;
    const id = hash01(i, seed);
    // Each strip's joints at heights of their own.
    const run = 74 + id * 24;
    const near = Math.abs(((((y + id * 190) % run) + run) % run) - 4);
    let col = mix(PROM.goldLit, PROM.leafTan, 0.3 + id * 0.45);
    col = mix(col, PROM.leaf, clamp01(hash01(i, seed + 9) - 0.72) * 1.2);
    col = tone(col, round(u) * 0.8 - 0.06);
    if (near < 2.2) col = tone(col, -0.3);
    // Damp and moss from the ground, weather from the top.
    col = mix(
      col,
      PROM.hedgeDeep,
      clamp01((y - foot + 34) / 34 + (id - 0.5) * 0.5) * 0.46,
    );
    return tone(col, (valueNoise(x / 2, y / 22, seed) - 0.5) * 0.2);
  });
  c.beginPath();
  for (let x = x0; x <= x1; x += wide) {
    c.moveTo(x, top);
    c.lineTo(x, foot);
  }
  ink(c, 1.4, 0.55);
  const rails = [top + 34, (top + foot) / 2 + 8];
  // Each rail's own shade on the strips under it.
  for (const y of rails) {
    c.fillStyle = "rgba(60,34,18,0.24)";
    c.fillRect(x0, y + 7, x1 - x0, 9);
  }
  rails.forEach((y, i) => rail(c, x0 - 8, x1 + 8, y, 17, seed + i));
  rail(c, x0 - 14, x1 + 14, top - 2, 24, seed + 7);
  for (let x = x0 + 60; x < x1; x += 136) for (const y of rails) knot(c, x, y);
}
