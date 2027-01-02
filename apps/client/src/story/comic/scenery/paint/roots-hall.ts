/**
 * The Roots' hall as the painters of its court and its trail still draw it:
 * the underside of the Coliseum's floor overhead and the round wall of packed
 * earth, with the stones and amber bedded in it. (The comic's own hall is
 * modeled: scripts/comic-blender/root_hall.)
 */
import { FRAME } from "../vale-frame";
import { HALL, wallFoot, wallTop } from "../roots-frame";
import { amberLump } from "./roots-amber";
import { ROOTS } from "./roots-palette";
import { lit } from "./roots-light";
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";

const { w: W } = FRAME;
const { eye } = HALL;
const MID = W / 2;

const solid = (col: RGB): [number, number, number, number] => [...col, 255];

/** The rows of slabs overhead, nearest first: how far away each edge is. */
const ROWS = [0.94, 1.12, 1.33, 1.58, 1.9, 2.3];
const SLAB = 236;
/** A point of the ceiling, `far` away and `along` from the middle. */
const overhead = (along: number, far: number) =>
  [MID + along / far, eye - eye / far] as const;

/** The Coliseum's floor from underneath: big sand-stone slabs in rows. */
export function ceiling(c: Ctx) {
  c.fillStyle = css(ROOTS.earthDeep);
  c.fillRect(0, 0, W, eye);
  for (let row = ROWS.length - 2; row >= 0; row--) {
    const near = ROWS[row],
      far = ROWS[row + 1];
    const reach = Math.ceil((W * far) / 2 / SLAB) + 1;
    for (let i = -reach; i < reach; i++) {
      const from = (i + (row % 2) * 0.5) * SLAB;
      const seed = row * 97 + i;
      // A slab gone: earth and dark show where it was.
      const gone = hash01(seed, 4) > 0.9;
      const joint = 5;
      const pts = [
        overhead(from + joint, near + 0.006),
        overhead(from + SLAB - joint, near + 0.006),
        overhead(from + SLAB - joint, far - 0.006),
        overhead(from + joint, far - 0.006),
      ];
      trace(c, pts);
      const xs = pts.map((p) => p[0]),
        ys = pts.map((p) => p[1]);
      const box = {
        x: Math.min(...xs) - 1,
        y: Math.min(...ys) - 1,
        w: Math.max(...xs) - Math.min(...xs) + 2,
        h: Math.max(...ys) - Math.min(...ys) + 2,
      };
      if (box.x > W || box.x + box.w < 0) continue;
      const shade = hash01(seed, 1) * 0.9 - 0.4;
      grain(c, box, 2, (x, y) => {
        const z = eye / Math.max(1, eye - y);
        const u = (x - MID) * z;
        const pits = fbm(u / 26, (z * 900) / 26, 41, 4) - 0.5;
        const stain = fbm(u / 210, (z * 900) / 160, 47, 3) - 0.5;
        if (gone)
          return solid(
            mix(ROOTS.earthDeep, ROOTS.earth, clamp01(0.3 + pits * 1.2)),
          );
        const col = lit(
          ROOTS.sand,
          ROOTS.barkLit,
          ROOTS.sandDeep,
          Math.max(-1, Math.min(1, shade + pits * 0.7 + stain * 0.9 - 0.1)),
          x,
          y,
        );
        return solid(col);
      });
      trace(c, pts);
      ink(c, 2.2 / near, gone ? 0.4 : 0.75);
    }
  }
  // Up there it is dark, darkest over our heads.
  const g = c.createLinearGradient(0, 0, 0, eye * 0.55);
  g.addColorStop(0, css(ROOTS.earthDeep, 0.6));
  g.addColorStop(1, css(ROOTS.earthDeep, 0.12));
  c.fillStyle = g;
  c.fillRect(0, 0, W, eye * 0.6);
}

/** Seams of stones and of amber: how high, from where to where, how many. */
export type Seam = readonly [number, number, number, number, boolean];
/** The round wall: packed earth in beds, stones and amber set in it. */
export function wall(c: Ctx, seams: readonly Seam[]) {
  const shape = () => {
    c.beginPath();
    c.moveTo(0, wallTop(0));
    for (let x = 0; x <= W; x += 12) c.lineTo(x, wallTop(x) + rough(x, 3) * 14);
    for (let x = W; x >= 0; x -= 12) c.lineTo(x, wallFoot(x) + 4);
    c.closePath();
  };
  shape();
  const top = HALL.top.sides - 20;
  grain(c, { x: 0, y: top, w: W, h: HALL.foot.sides - top + 10 }, 2, (x, y) => {
    const up = (wallFoot(x) - y) / (wallFoot(x) - wallTop(x));
    // The beds follow the wall round.
    const bed = fbm(x / 900, up * 9 + fbm(x / 260, up * 3, 5, 3) * 1.6, 11, 4);
    const clods = fbm(x / 34, y / 24, 17, 4) - 0.5;
    const k = (bed - 0.5) * 1.7 + clods * 0.9 - up * 0.35 + 0.12;
    // The dark gathers under the roof.
    const roof = clamp01(1 - (y - wallTop(x) + 10) / 130) * 0.75;
    const col = lit(
      ROOTS.earth,
      ROOTS.earthLit,
      ROOTS.earthDeep,
      Math.max(-1, Math.min(1, k)),
      x,
      y,
    );
    return solid(mix(col, ROOTS.earthDeep, roof));
  });
  // Stones and lumps of amber, bedded in it, each lit on the light's side.
  // They lie in seams, as earth is laid down, thinning out along them.
  const r = rng(77);
  for (const [bed, from, to, many, amber] of seams)
    for (let i = 0; i < many; i++) {
      const x = W * (from + (to - from) * ((i + r() * 0.9) / many));
      const up = bed + (r() - 0.5) * 0.07;
      const y = wallFoot(x) - up * (wallFoot(x) - wallTop(x));
      const size = amber ? 8 + r() * 12 : 5 + r() ** 2 * 22;
      bedded(c, x, y, size, many * 31 + i, amber);
    }
  c.beginPath();
  for (let x = 0; x <= W; x += 12) {
    const y = wallTop(x) + rough(x, 3) * 14;
    if (x) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  ink(c, 2.2, 0.6);
}
const rough = (x: number, seed: number) => fbm(x / 38, seed, seed, 3) - 0.5;

/** A stone (or a lump of amber) set in the earth. */
export function bedded(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  amber: boolean,
) {
  if (amber) return amberLump(c, x, y, s, seed);
  const r = rng(seed * 13 + 5);
  const n = 8;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2,
      d = s * (0.78 + r() * 0.35);
    return [x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d * 0.8] as const;
  });
  trace(c, pts);
  const col = mix(ROOTS.sand, ROOTS.slate, r() * 0.6);
  const way = Math.sign(HALL.light.x - x) || 1;
  grain(
    c,
    { x: x - s * 1.6, y: y - s * 1.2, w: s * 3.2, h: s * 2.4 },
    1,
    (px, py) => {
      const turn = ((px - x) / s) * way * 0.5 + ((py - y) / s) * 0.35;
      const k = turn * 0.8 + (fbm(px / 7, py / 7, seed, 3) - 0.5) * 0.8;
      return solid(
        lit(
          col,
          ROOTS.barkLit,
          ROOTS.sandDeep,
          Math.max(-1, Math.min(1, k)),
          px,
          py,
        ),
      );
    },
  );
  trace(c, pts);
  ink(c, 1.8, 0.65);
}
