/**
 * The Dojo's floor (dojo.ts): polished boards running away from the eye, and
 * three straw mats bound in dark cloth where duelists stand. One texture, by
 * ground units (promenade-view.ts), so boards and weave narrow with distance.
 */
import { FRAME } from "../vale-frame";
import {
  castShade,
  clamp01,
  fbm,
  hash01,
  ink,
  mix,
  texture,
  tone,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { PROM } from "./promenade-palette";
import { groundAt, see, type View } from "./promenade-view";

/** The mats, in ground units: how many across, their size, their binding. */
const MATS = { n: 3, wide: 392, near: 566, far: 1000, binding: 17 } as const;
const HALF = (MATS.n * MATS.wide) / 2;
const BOARD = 74;

/** A line `wide` ground units thick at `dist` from here, softened far off. */
const line = (dist: number, wide: number, reach: number) =>
  clamp01((wide + reach - dist) / Math.max(reach, 0.8)) *
  clamp01((wide * 2.2) / (wide + reach));

function matAt(x: number, d: number, reach: number): RGB {
  const u = (x + HALF) / MATS.wide,
    i = Math.floor(u);
  const edge = Math.min(u - i, 1 - (u - i)) * MATS.wide;
  const rush = rushAt(x, d, reach, i);
  // (Its edge softened by what one texel covers, so it never steps.)
  const bound = clamp01((MATS.binding - edge) / reach + 0.5);
  if (bound > 0) {
    // Cloth: deep green, a small gold diamond woven every so often.
    const cell = ((((d % 46) + 46) % 46) - 23) / 23;
    const off = Math.abs(edge - MATS.binding / 2) / (MATS.binding / 2);
    const gold = clamp01(
      (0.86 - Math.abs(cell) * 1.7 - off) * (6 / reach) + 0.5,
    );
    const cloth = tone(
      PROM.hedgeDeep,
      (valueNoise(x / 2, d / 3, 5) - 0.5) * 0.3,
    );
    return mix(rush, mix(cloth, PROM.gold, gold * 0.72), bound);
  }
  return rush;
}

/** Rush: fine ribs across, crossed by the warp, each mat laid its own way. */
function rushAt(x: number, d: number, reach: number, i: number): RGB {
  const rib = Math.sin(d * 0.72) * clamp01(3 / (reach * 2.2));
  const warp = line(Math.abs((((x + HALF) % 26) + 26) % 26), 1.1, reach);
  let col = mix(PROM.leafLit, PROM.goldLit, 0.62 + (hash01(i, 3) - 0.5) * 0.16);
  col = tone(col, rib * 0.07 - warp * 0.13 - 0.08);
  return tone(col, (fbm(x / 12, d / 150, 21 + i, 3) - 0.5) * 0.3);
}

function boardAt(x: number, d: number, reach: number): RGB {
  const u = x / BOARD,
    i = Math.floor(u),
    id = hash01(i, 13);
  // Butt joints, each board's at its own place.
  const along = d / 620 + id * 5,
    j = Math.floor(along);
  const plank = hash01(i, j + 31);
  const seam = Math.max(
    line(Math.min(u - i, 1 - (u - i)) * BOARD, 1.3, reach),
    line(Math.min(along - j, 1 - (along - j)) * 620, 1.5, reach * 4),
  );
  let col = mix(PROM.wood, PROM.gold, 0.16 + plank * 0.24);
  col = tone(col, (plank - 0.5) * 0.24);
  // Grain drawn out along the board, its knots.
  const flow = fbm(x / 9 + plank * 40, d / 210, 41, 4);
  col = tone(col, (flow - 0.5) * 0.52);
  const knot = Math.hypot(
    (u - i - 0.3 - plank * 0.4) * BOARD,
    (along - j - plank) * 210,
  );
  if (hash01(i, j + 77) > 0.6) col = tone(col, -0.42 * clamp01(1 - knot / 9));
  return mix(col, PROM.woodDeep, seam * 0.78);
}

/** Boards from `far` down to the frame's foot, the mats on them. */
export function deck(c: Ctx, v: View, far: number) {
  const onMats = (x: number, d: number) =>
    Math.abs(x) < HALF && d > MATS.near && d < MATS.far;
  texture(c, 0, far, FRAME.w, FRAME.h - far, 1.25, (px, py) => {
    const { x, d, s } = groundAt(v, px, py);
    const reach = 1.25 / s;
    const mat = onMats(x, d);
    let col = mat ? matAt(x, d, reach) : boardAt(x, d, reach);
    // Wax: the Glare lies along the boards in a long worn shine, from the east.
    const east = clamp01((px - 900) / 2300);
    const wear = fbm(x / 210, d / 700, 51, 3);
    const shine = clamp01(wear - 0.34) * (0.3 + east * 0.95) * (mat ? 0.45 : 1);
    col = mix(col, PROM.white, clamp01(shine));
    return [...mix(col, PROM.glareHaze, clamp01((d - 900) / 1500)), 255];
  });
  // The mats lie on the boards: a lip of their own thickness, a thin shade.
  const corner = (x: number, d: number) => see(v, x, 0, d);
  const outline = [
    corner(-HALF, MATS.far),
    corner(HALF, MATS.far),
    corner(HALF, MATS.near),
    corner(-HALF, MATS.near),
  ];
  const [farWest, , , nearWest] = outline;
  castShade(
    c,
    (g) => {
      trace(g, [
        farWest,
        nearWest,
        [nearWest[0] - 20, nearWest[1] + 4],
        [farWest[0] - 11, farWest[1] + 2],
      ]);
      g.fill();
    },
    5,
  );
  trace(c, outline);
  ink(c, 2, 0.75);
}
