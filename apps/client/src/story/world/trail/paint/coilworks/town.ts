/**
 * Coilworks far off and close behind its street: the split storm with the
 * Conductor Ring on its rise under it, and the rows of houses the road runs
 * along, lit where someone has power and dark after the surge.
 */
import {
  bloom,
  css,
  hash01,
  mix,
  rng,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  stormShade,
  underfoot,
} from "../../../../comic/scenery/paint/coilworks-form";
import {
  house,
  type House,
} from "../../../../comic/scenery/paint/coilworks-houses";
import {
  catenaryPole,
  ringFromAfar,
  wire,
} from "../../../../comic/scenery/paint/coilworks-machines";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import {
  lightning,
  rainCurtains,
  skyDome,
  thunderhead,
} from "../../../../comic/scenery/paint/coilworks-sky";
import { FAR_W } from "../land";
import { HORIZON_Y } from "../trail-camera";
import { TRAIL_H } from "../trail-frame";
import { BACK_Y, sideAt } from "./zones";

/** The storm's heaps, far to near: how low, how big, how deep in the haze. */
const HEAPS = [
  [0.94, 40, 0.75],
  [0.7, 84, 0.45],
  [0.36, 140, 0.18],
  [0.02, 158, 0],
] as const;
/**
 * The Ring in this sky: the middle of its deck's near edge, and its width.
 * It shows from the street to the yards. The far layer moves at 0.4 of
 * the road's pace, so it has to stand this far west to have left the view
 * once the road is under the real Ring's wall (ring-wall.ts): never two.
 */
const RING = { x: 1085, y: HORIZON_Y - 40, w: 220 } as const;
const BOLTS = [
  { side: "west", seed: 34, from: [560, 30], to: [500, HORIZON_Y - 20] },
  { side: "east", seed: 23, from: [2790, 40], to: [2870, HORIZON_Y - 20] },
] as const;

const ROOFS = ["gable", "vault", "flat", "gable", "vault", "spool"] as const;
const WALLS = ["slate", "plum", "teal", "rust"] as const;

export function stormSky(c: Ctx) {
  skyDome(c, HORIZON_Y, "storm");
  const r = rng(77);
  HEAPS.forEach(([at, s, haze], row) => {
    for (let x = -s; x < FAR_W + s; x += s * (1.5 + r() * 1.1)) {
      const y = HORIZON_Y * at + (r() - 0.5) * s * 0.5;
      const size = s * (0.6 + r() * 0.75);
      thunderhead(c, x, y, size, Math.round(x) + row * 991, "storm", haze);
    }
  });
  rainCurtains(c, HORIZON_Y * 0.5, HORIZON_Y + 14);
  for (const { side, seed, from, to } of BOLTS)
    lightning(c, seed, from, to, {
      col: COIL[side],
      core: side === "west" ? COIL.westCore : COIL.eastCore,
      w: 3.6,
    });
  ringFromAfar(c, RING.x, RING.y, RING.w, 0.34);
  c.fillStyle = css(mix(COIL.cinder, COIL.haze, 0.4));
  c.fillRect(0, HORIZON_Y + 20, FAR_W, TRAIL_H);
  for (const [i, { y, s, far }] of FAR_ROWS.entries()) {
    for (let x = -20 - i * 23, k = i * 3; x < FAR_W + s; k++) {
      const side = sideAt(x, FAR_W);
      const size = s * (1 + (k % 4) * 0.1);
      const h: House = {
        x,
        y: y + (k % 2) * 7,
        s: size,
        floors: ([1, 2, 1, 1, 1] as const)[k % 5],
        roof: ROOFS[k % ROOFS.length],
        wall: WALLS[k % WALLS.length],
        side,
        seed: 210 + k + i * 97,
        far,
      };
      house(c, h, side === "west");
      x += size * (1.08 + (k % 3) * 0.1);
    }
    bloom(c, FAR_W / 2, y + 6, FAR_W * 0.8, 26, COIL.haze, 0.62 - i * 0.12);
  }
}

/**
 * The town lying below, row by row toward the eye, as far down as the land
 * before it can leave open (past the parapet, past the Ring's barrier).
 */
const FAR_ROWS = [
  { y: HORIZON_Y + 26, s: 50, far: 0.55 },
  { y: HORIZON_Y + 74, s: 58, far: 0.5 },
  { y: HORIZON_Y + 122, s: 66, far: 0.46 },
  { y: HORIZON_Y + 172, s: 74, far: 0.42 },
] as const;

/** One row of houses: where they stand, how big, how far in the haze. */
interface Row {
  y: number;
  s: number;
  far: number;
  seed: number;
}
export const ROWS = {
  /** Behind the ground's far edge. */
  back: { y: BACK_Y - 6, s: 70, far: 0.36, seed: 700 },
  /** On it: the street's own houses. */
  front: { y: BACK_Y + 16, s: 94, far: 0.16, seed: 740 },
} satisfies Record<string, Row>;

/**
 * One row of houses behind the road from `x0` to `x1`, shoulder to
 * shoulder, `w` the trail's width; `lit`: the share of them with power.
 */
export function houses(
  c: Ctx,
  { y, s, far, seed }: Row,
  [x0, x1]: readonly [number, number],
  w: number,
  lit: number,
) {
  const row: House[] = [];
  for (let x = x0 + s * 0.5, k = 0; x < x1 - s * 0.4; k++) {
    const own = Math.round(x) + seed;
    const size = s * (0.9 + hash01(own, 3) * 0.2);
    row.push({
      x,
      y: y + (k % 2) * 4,
      s: size,
      floors: hash01(own, 4) > 0.42 ? 2 : 1,
      roof: ROOFS[Math.floor(hash01(own, 5) * ROOFS.length)],
      wall: WALLS[(k + (seed % 3)) % WALLS.length],
      side: sideAt(x, w),
      seed: own,
      far,
    });
    x += size * 1.1;
  }
  stormShade(c, (g) => {
    for (const h of row) underfoot(g, h.x, h.y, h.s * 0.92);
  });
  for (const h of row) house(c, h, hash01(h.seed, 6) < lit);
}

/** Poles along the back of the street, a line hung from one to the next. */
export function overheadLine(
  c: Ctx,
  xs: readonly number[],
  y: number,
  h: number,
  reach: number,
) {
  stormShade(c, (g) => {
    for (const x of xs) underfoot(g, x, y, 22);
  });
  const hung = xs.map((x) => catenaryPole(c, x, y, h, reach));
  for (let k = 1; k < hung.length; k++)
    wire(c, hung[k - 1], hung[k], 5, 1.6, COIL.copper);
  return hung;
}
