/**
 * The hall under the Coliseum on the finale's trail, from far to near: the
 * gallery in its haze, what is left of its round wall (banks of packed earth
 * with stones and amber in them), the oldest arches standing free, the roots
 * from roof to floor, the old stair at the end, and the slabs overhead with
 * the night in their cracks. The Spire's foot has spire.ts.
 */
import {
  clamp01,
  fbm,
  grain,
  ink,
  mix,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { bedded, ceiling } from "../../../../comic/scenery/paint/roots-hall";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { buriedArch } from "../../../../comic/scenery/paint/roots-stone";
import { wallTop } from "../../../../comic/scenery/roots-frame";
import { TRAIL_H } from "../trail-frame";
import { farGallery, galleryMist } from "./far-gallery";
import { COLUMNS, LONG_ROOT, TRUNKS } from "./hall-roots";
import { cracks } from "./moonbeams";
import { GATE, oldStair } from "./old-stair";
import {
  OPENS,
  fromHall,
  hallFoot,
  inHall,
  inUnits,
  litAt,
  standingAt,
  toHall,
} from "./place";
import { paintGrownTogether, paintRoots } from "./root-paint";
import { spire } from "./spire";

/** The Coliseum's oldest arches: whole, broken, deep in the earth. */
interface Arch {
  x: number;
  w: number;
  sunk: number;
  filled: number;
  slope: number;
  seed: number;
  fallen?: readonly [number, number];
}
const ARCHES: readonly Arch[] = [
  { x: 2272, w: 270, sunk: 0, filled: 0.22, slope: 0.7, seed: 1 },
  { x: 2650, w: 236, sunk: 62, filled: 0.26, slope: -0.6, seed: 3 },
  {
    x: 3900,
    w: 262,
    sunk: 18,
    filled: 0.42,
    slope: -0.9,
    seed: 2,
    fallen: [5, 8],
  },
];

/** Where the wall still stands, and how high: across, up from the floor. */
const BANKS: readonly (readonly [x: number, up: number])[] = [
  [1700, 420],
  [1850, 330],
  [1940, 190],
  [2060, 88],
  [2140, 120],
  [2400, 150],
  [2470, 96],
  [2540, 60],
  [2780, 128],
  [2880, 74],
  [3015, 40],
  [3180, 84],
  [3300, 168],
  [3370, 120],
  [3580, 130],
  [3680, 190],
  [3780, 96],
  [4040, 150],
  [4140, 280],
  [4260, 430],
  [4400, 520],
];
function bankTop(x: number) {
  const i = Math.max(
    0,
    Math.min(BANKS.length - 2, BANKS.findIndex(([bx]) => bx > x) - 1),
  );
  const [ax, a] = BANKS[i],
    [bx, b] = BANKS[i + 1];
  const t = clamp01((x - ax) / (bx - ax));
  const up = a + (b - a) * t * t * (3 - 2 * t);
  const broken =
    (fbm(x / 60, 7, 1911, 4) - 0.5) * 44 + (fbm(x / 13, 3, 1913, 3) - 0.5) * 12;
  return hallFoot(x) - up + broken * Math.min(1, up / 80);
}

/** Amber in the banks, in seams, clear of what stands before it (its light
 *  would shine through): across, up from the floor, how big. What
 *  glows by itself down here (light.ts). */
export const AMBER: readonly (readonly [x: number, up: number, s: number])[] = [
  [1882, 84, 15],
  [1908, 62, 24],
  [1938, 40, 12],
  [2484, 66, 15],
  [2506, 42, 21],
  [2792, 66, 24],
  [2796, 32, 13],
  [3292, 108, 28],
  [3266, 82, 16],
  [3322, 86, 12],
  [3664, 118, 24],
  [3640, 92, 14],
  [3690, 86, 11],
  [4146, 168, 26],
  [4176, 138, 16],
];
/** Stones in them. */
const STONES: readonly (readonly [number, number, number])[] = [
  [1872, 262, 16],
  [1902, 238, 10],
  [1968, 62, 13],
  [2130, 58, 14],
  [2416, 118, 12],
  [2456, 52, 9],
  [2806, 26, 12],
  [2836, 48, 9],
  [3196, 40, 12],
  [3318, 128, 15],
  [3346, 62, 10],
  [3598, 72, 13],
  [3704, 142, 16],
  [3736, 66, 10],
  [4066, 96, 14],
  [4176, 220, 18],
  [4206, 176, 11],
  [4250, 286, 15],
];

function banks(c: Ctx, width: number) {
  c.beginPath();
  c.moveTo(OPENS - 20, hallFoot(OPENS) + 60);
  for (let x = OPENS - 20; x <= width; x += 4) c.lineTo(x, bankTop(x));
  c.lineTo(width, hallFoot(width) + 60);
  c.closePath();
  grain(
    c,
    { x: OPENS - 20, y: -140, w: width - OPENS + 20, h: 640 },
    1.5,
    (x, y) => {
      const deep = y - bankTop(x);
      const beds =
        fbm(x / 210, y / 26 + fbm(x / 120, y / 50, 1915, 3) * 2, 1917, 4) - 0.5;
      const clods = fbm(x / 18, y / 13, 1919, 4) - 0.5;
      const lip = Math.exp(-deep / 9) * 0.5;
      const col = litAt(
        ROOTS.earth,
        ROOTS.earthLit,
        ROOTS.earthDeep,
        Math.max(-1, Math.min(1, beds * 1.6 + clods * 1.1 + lip - 0.08)),
        x,
        y,
      );
      return mix(
        col,
        ROOTS.earthDeep,
        clamp01(1 - (hallFoot(x) - y) / 40) * 0.4,
      );
    },
  );
  c.beginPath();
  for (let x = OPENS - 20; x <= width; x += 4) c.lineTo(x, bankTop(x));
  ink(c, 1.8, 0.5);
  STONES.forEach(([x, up, s], i) =>
    standingAt(c, x, hallFoot(x) - up, (own, px, py) =>
      bedded(own, px, py, inUnits(s), 1921 + i, false),
    ),
  );
  AMBER.forEach(([x, up, s], i) =>
    standingAt(c, x, hallFoot(x) - up, (own, px, py) =>
      bedded(own, px, py, inUnits(s), 1951 + i, true),
    ),
  );
}

/** The Coliseum's floor from underneath, as far back as the hall's wall. */
function slabs(c: Ctx, width: number) {
  c.save();
  c.beginPath();
  c.moveTo(OPENS, -30);
  for (let x = OPENS; x <= width; x += 8) {
    const [own] = toHall(x, 0);
    c.lineTo(
      x,
      fromHall(0, wallTop(own))[1] + (fbm(x / 26, 5, 1923, 3) - 0.5) * 12 + 6,
    );
  }
  c.lineTo(width, -30);
  c.closePath();
  c.clip();
  inHall(c, (own) => ceiling(own));
  cracks(c);
  c.restore();
}

/** Everything of the hall behind its floor. */
export function hallBack(c: Ctx, width: number) {
  c.save();
  c.beginPath();
  c.rect(OPENS, -30, width, TRAIL_H);
  c.clip();
  farGallery(c, width);
  galleryMist(c, width);
  slabs(c, width);
  oldStair(c);
  banksButGate(c, width);
  for (const { x, w, ...arch } of ARCHES)
    standingAt(c, x, hallFoot(x), (own, px) =>
      buriedArch(own, { ...arch, x: px, w: inUnits(w), open: true }),
    );
  c.restore();
}

/** The banks run up to the gate's stones and on from them, never over it. */
function banksButGate(c: Ctx, width: number) {
  const half = GATE.w / 2 - 6;
  c.save();
  c.beginPath();
  c.rect(OPENS - 20, -30, GATE.x - half - OPENS + 20, TRAIL_H);
  c.rect(GATE.x + half, -30, width, TRAIL_H);
  c.clip();
  banks(c, width);
  c.restore();
}

/** What stands on the floor by the wall, and what comes down to it. */
export function hallRoots(c: Ctx) {
  paintRoots(c, COLUMNS);
  spire(c);
  paintGrownTogether(c, LONG_ROOT);
  paintRoots(c, TRUNKS);
}
