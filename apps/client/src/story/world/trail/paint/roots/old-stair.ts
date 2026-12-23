/**
 * Where the finale's trail comes to: the Coliseum's oldest gate, whole, with
 * its worn stair going up out of the hall, and the night at its head. The
 * moon comes down it and lies on the floor before it.
 */
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import {
  buriedArch,
  openingOf,
} from "../../../../comic/scenery/paint/roots-stone";
import { MOONLIGHT } from "./moonbeams";
import { fromHall, inHall, inUnits, toHall } from "./place";

/** The gate: its middle, how wide it stands. */
export const GATE = { x: 3476, w: 300 } as const;
const OWN = { x: toHall(GATE.x, 0)[0], w: inUnits(GATE.w), sunk: -34 };
const opening = openingOf(OWN);
const FOOT = fromHall(0, opening.foot)[1];
/** Its opening: half as wide, and where its round begins. */
const HALF = opening.r / inUnits(1);
const SPRING = fromHall(0, opening.spring)[1];
export const OPENING = { half: HALF, spring: SPRING, foot: FOOT } as const;

const STEPS = 9;
/** The stair's head: how high, how much narrower than its foot. */
const HEAD = { y: 214, narrow: 0.56 } as const;
/** Where step `i`'s edge is (0 the floor), and how wide it is there. */
const stepAt = (i: number) => {
  const t = i / STEPS;
  // Each is a little shallower than the last: it runs away from us.
  const up = 1 - (1 - t) ** 1.25;
  return {
    y: FOOT + (HEAD.y - FOOT) * up,
    half: HALF * (1 + (HEAD.narrow - 1) * up),
  };
};

const NIGHT: RGB = [92, 116, 196];

export function oldStair(c: Ctx) {
  c.save();
  // The passage it climbs through: its walls dark, the night at its end.
  c.beginPath();
  c.moveTo(GATE.x - HALF, FOOT);
  c.lineTo(GATE.x - HALF, SPRING);
  c.arc(GATE.x, SPRING, HALF + 1, Math.PI, 0);
  c.lineTo(GATE.x + HALF, FOOT);
  c.closePath();
  c.clip();
  c.beginPath();
  c.rect(GATE.x - HALF, 60, HALF * 2, FOOT - 60);
  grain(
    c,
    { x: GATE.x - HALF, y: 60, w: HALF * 2, h: FOOT - 60 },
    1.5,
    (x, y) => {
      const n = fbm(x / 16, y / 11, 1881, 4) - 0.5;
      const near = clamp01(1 - Math.abs(x - GATE.x) / HALF);
      return mix(
        ROOTS.earthDeep,
        mix(ROOTS.slateDeep, ROOTS.slate, 0.4),
        clamp01(near * 0.55 + n),
      );
    },
  );
  night(c);
  for (let i = STEPS - 1; i >= 0; i--) step(c, i);
  c.restore();
  inHall(c, (own) =>
    buriedArch(own, {
      ...OWN,
      filled: -0.4,
      slope: 0,
      seed: 6,
      open: true,
    }),
  );
}

/** The opening at the stair's head, with a few stars in it. */
export const NIGHT_AT = { x: GATE.x, y: HEAD.y - 34, r: HALF * HEAD.narrow };
function night(c: Ctx) {
  const { x, r } = NIGHT_AT;
  c.beginPath();
  c.moveTo(x - r, HEAD.y + 2);
  c.lineTo(x - r, HEAD.y - 32);
  c.arc(x, HEAD.y - 32, r, Math.PI, 0);
  c.lineTo(x + r, HEAD.y + 2);
  c.closePath();
  const sky = c.createLinearGradient(0, HEAD.y - 100, 0, HEAD.y);
  sky.addColorStop(0, css(mix(NIGHT, [40, 52, 120], 0.6)));
  sky.addColorStop(1, css(mix(NIGHT, MOONLIGHT, 0.65)));
  c.fillStyle = sky;
  c.fill();
  ink(c, 2, 0.7);
  for (const [dx, dy, s] of [
    [-26, -52, 1.6],
    [9, -70, 1.3],
    [30, -44, 1.8],
    [-8, -30, 1.1],
  ] as const) {
    c.fillStyle = css([236, 242, 255], 0.95);
    c.beginPath();
    c.arc(x + dx, HEAD.y + dy, s, 0, Math.PI * 2);
    c.fill();
  }
  bloom(c, x, HEAD.y - 20, r * 1.7, r * 1.3, MOONLIGHT, 0.34);
}

function step(c: Ctx, i: number) {
  const low = stepAt(i),
    high = stepAt(i + 1);
  // The tread runs back from its edge; the riser stands under it.
  const rise = (low.y - high.y) * 0.56;
  const edge = low.y - rise;
  const riser = [
    [GATE.x - low.half, low.y],
    [GATE.x - low.half, edge],
    [GATE.x + low.half, edge],
    [GATE.x + low.half, low.y],
  ] as const;
  const tread = [
    [GATE.x - low.half, edge],
    [GATE.x - high.half, high.y],
    [GATE.x + high.half, high.y],
    [GATE.x + low.half, edge],
  ] as const;
  const stone = (k: number) => (x: number, y: number) => {
    const n = fbm(x / 11, y / 5, 1883 + i, 4) - 0.5;
    // Feet wore its middle pale.
    const worn = Math.exp(-(((x - GATE.x) / (low.half * 0.5)) ** 2)) * 0.16;
    return mix(
      ROOTS.sandDeep,
      mix(ROOTS.sand, ROOTS.slateLit, 0.5),
      clamp01(k + worn + n * 0.7 + i * 0.03),
    );
  };
  for (const [pts, k] of [
    [tread, 0.86],
    [riser, 0.2],
  ] as const) {
    const ys = pts.map(([, y]) => y);
    const top = Math.min(...ys);
    trace(c, pts);
    grain(
      c,
      {
        x: GATE.x - low.half,
        y: top,
        w: low.half * 2,
        h: Math.max(...ys) - top,
      },
      1,
      stone(k),
    );
    trace(c, pts);
    ink(c, 1.4, 0.55);
  }
}

/** The paving before the gate, from its foot down to the road: half as wide
 *  at each end, and where it ends. */
export const APPROACH = { far: HALF + 26, near: 168, foot: 640 } as const;
const ROWS = 7;
/** Row `i`'s far edge: rows look shallower the farther they lie. */
const rowAt = (i: number) =>
  FOOT - 2 + (APPROACH.foot - FOOT) * (i / ROWS) ** 1.35;
const halfAt = (y: number) =>
  APPROACH.far +
  ((APPROACH.near - APPROACH.far) * (y - FOOT)) / (APPROACH.foot - FOOT);

export function approach(c: Ctx) {
  for (let row = 0; row < ROWS; row++) {
    const y0 = rowAt(row),
      y1 = rowAt(row + 1);
    const many = 4 + (row % 2);
    for (let i = 0; i < many; i++) {
      const seed = 1885 + row * 11 + i;
      const at = (n: number, y: number) =>
        GATE.x + ((n / many) * 2 - 1) * halfAt(y);
      const pts = [
        [at(i, y0), y0],
        [at(i + 1, y0), y0],
        [at(i + 1, y1), y1],
        [at(i, y1), y1],
      ] as const;
      const own = hash01(seed, 5) - 0.5;
      const box = {
        x: at(i, y1) - 2,
        y: y0,
        w: (halfAt(y1) * 2) / many + 24,
        h: y1 - y0,
      };
      trace(c, pts);
      grain(c, box, 1.3, (x, y) => {
        const pits = fbm(x / 9, y / 5, seed, 4) - 0.5;
        // Earth has come in over its sides and where it meets the road.
        const side = Math.abs(x - GATE.x) / halfAt(y);
        const lost =
          (fbm(x / 46, y / 20, 1887, 4) - 0.56) * 4 +
          clamp01((side - 0.8) * 5) * 0.8 +
          clamp01((y - 556) / 70) * 1.2;
        const col = mix(
          ROOTS.sandDeep,
          mix(ROOTS.sand, ROOTS.slateLit, 0.4),
          clamp01(0.56 + own * 0.5 + pits * 0.8),
        );
        return [...col, clamp01(1 - lost) * 255];
      });
      trace(c, pts);
      ink(c, 1.4, 0.4 * clamp01(1.5 - row / 4.2));
    }
  }
}
