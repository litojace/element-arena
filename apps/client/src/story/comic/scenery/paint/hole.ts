/**
 * The hole Wombolder leaves when it bursts out of the road (chapter 1,
 * panels 3 and 4): the earth it threw up lying round it, a torn rim, the
 * far wall of dug soil lit by the low sun, roots cut through, dark below.
 * Drawn once, stood in a panel as a prop (`vale-hole`).
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { rubble } from "./crystals";
import { VALE } from "./palette";

export const HOLE_SIZE = { w: 1200, h: 380 } as const;

const { w: W, h: H } = HOLE_SIZE;
const HOLE = { x: W / 2, y: H * 0.52, rx: 470, ry: 112 } as const;
/** So deep that no light gets there. */
const DEEP: RGB = [30, 18, 14];

/** The torn rim at angle `a`: never a clean oval. */
const rimAt = (a: number) =>
  1 + (fbm(Math.cos(a) * 3 + 7, Math.sin(a) * 3 + 7, 3, 3) - 0.5) * 0.24;
const onRim = (a: number, k = 1): [number, number] => [
  HOLE.x + Math.cos(a) * HOLE.rx * rimAt(a) * k,
  HOLE.y + Math.sin(a) * HOLE.ry * rimAt(a) * k,
];

/** A clod of the road's soil, lit on its top. */
const clod = (c: Ctx, a: number, k: number, s: number, seed: number) => {
  const [x, y] = onRim(a, k);
  rubble(c, x, y, s, seed, {
    lit: tone(mix(VALE.soil, VALE.road, 0.35), 0.12),
    shade: VALE.soilDeep,
  });
};

export function hole(c: Ctx) {
  const r = rng(47);
  // The soil it threw out, thinning away over the road.
  c.beginPath();
  c.rect(0, 0, W, H);
  grain(c, { x: 0, y: 0, w: W, h: H }, 1.5, (x, y) => {
    const dx = (x - HOLE.x) / HOLE.rx,
      dy = (y - HOLE.y) / HOLE.ry;
    const out = Math.hypot(dx, dy) / rimAt(Math.atan2(dy, dx));
    const spill = clamp01(
      (1.24 - out) * 6 + (fbm(x / 34, y / 13, 12, 3) - 0.5) * 3.2,
    );
    let col = mix(VALE.soil, VALE.road, fbm(x / 60, y / 22, 13, 3) * 0.7);
    col = tone(col, (valueNoise(x / 2, y / 2, 14) - 0.5) * 0.22 - dx * 0.08);
    return [...col, 255 * spill * clamp01((1.27 - out) * 9)];
  });
  const rim = Array.from({ length: 120 }, (_, i) =>
    onRim((i / 120) * Math.PI * 2),
  );
  trace(c, rim);
  grain(c, { x: 60, y: 0, w: W - 120, h: H }, 1.5, (x, y) => {
    const u = clamp01(1 - ((x - HOLE.x) / (HOLE.rx * 1.1)) ** 2);
    const top = HOLE.y - HOLE.ry * Math.sqrt(u);
    // Down the far wall: packed layers, sunlit toward the east, then dark.
    const down = (y - top) / (HOLE.ry * 1.05);
    const bed = fbm(x / 150, (y - top) / 7, 15, 3);
    let col = tone(mix(VALE.soil, VALE.soilDeep, bed), (bed - 0.5) * 0.4);
    col = tone(col, ((x - HOLE.x) / HOLE.rx) * 0.16);
    col = tone(col, (valueNoise(x / 2, y / 2, 16) - 0.5) * 0.2);
    return [...mix(col, DEEP, clamp01(down * 1.25 - 0.12)), 255];
  });
  trace(c, rim);
  ink(c, 1.8, 0.7);
  roots(c, r);
  // Its far lip: a few big lumps and many crumbs, seated on the edge, and
  // closest at the two ends, where the wall turns toward us.
  for (let i = 0; i < 40; i++) {
    const a = Math.PI + ((i + r()) / 40) * Math.PI;
    const end = Math.abs(Math.cos(a)) ** 4;
    clod(c, a, 1.02, 4 + r() ** 3 * 22 + end * 8, 100 + i);
  }
  // Its near lip, between us and the dark, and what rolled off it.
  for (let i = 0; i < 30; i++) {
    const a = ((i + r() * 0.8) / 30) * Math.PI;
    clod(c, a, 1.01, 11 + r() * 19, 140 + i);
  }
  for (let i = 0; i < 26; i++)
    clod(c, r() * Math.PI * 2, 1.07 + r() * 0.1, 3 + r() * 7, 200 + i);
}

/** Roots cut through by the digging, hanging out of the far wall. */
function roots(c: Ctx, r: () => number) {
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.2 + (i / 6) * 0.6);
    const [x, y] = onRim(a, 0.99);
    const len = 22 + r() * 34,
      lean = (r() - 0.5) * 30;
    // Thick where the soil holds it, down to a hair.
    const thick = 3 + r() * 2.5;
    c.beginPath();
    c.moveTo(x - thick, y);
    c.quadraticCurveTo(x + lean - 1, y + len * 0.4, x + lean * 0.5, y + len);
    c.quadraticCurveTo(x + lean + 1, y + len * 0.4, x + thick, y);
    c.closePath();
    c.fillStyle = css(tone(VALE.barkLit, 0.12), 0.9);
    c.fill();
  }
}
