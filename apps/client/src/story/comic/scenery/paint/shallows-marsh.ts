/**
 * The Reed Marsh at dusk (chapter 2, panels 7, 7a and 9), painted by
 * scripts/story-paint over shallows-dusk.ts's sky:
 *
 * - `shallows-pool`: the frozen pool, a boulder of ice to sit on, reeds
 *   round it, the middle open to the idol;
 * - `shallows-marsh`: a path of wet sand through the reeds; on the right a
 *   hollow the tide has filled, seedlings in it;
 * - `shallows-reed`, `shallows-pot`: near, a reed out of focus; a pot with
 *   the water at its rim.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { clamp01, fbm, mix, type Ctx } from "./brush";
import { DUSK } from "./shallows-dusk-sky";
import { flats, strandline, type Lay } from "./shallows-flats";
import { longShade, outOfFocus, relight } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";
import {
  iceBoulder,
  iceLines,
  poolIce,
  reeds,
  seedling,
} from "./shallows-reeds";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** Lit from low behind: the ground warm far off, violet near the eye. */
const evening = (c: Ctx) =>
  relight(c, HY, H, SHALLOWS.duskLight, SHALLOWS.duskShade);

/** The evening sky, as the pools hold it. */
const EVENING_SKY = {
  low: SHALLOWS.duskSun,
  mid: mix(SHALLOWS.duskLow, SHALLOWS.duskSun, 0.45),
  high: mix(SHALLOWS.duskHigh, SHALLOWS.duskSun, 0.5),
};

/** A clump of reeds, its shade lying toward us, away from the low sun. */
function reedsAtDusk(...[c, x, y, w, h, seed]: Parameters<typeof reeds>) {
  longShade(c, DUSK.sun, { x, y, w: w * 0.6, long: 0.3 + h / 1100 });
  reeds(c, x, y, w, h, seed);
}

/** The frozen pool's reach: over 0 inside, an uneven round lying flat. */
const pool = (x: number, y: number) => {
  const u = (x - W * 0.5) / (W * 0.27),
    v = (y - (HY + 226)) / 142;
  return 1 - Math.hypot(u, v) + (fbm(x / 260, y / 70, 411, 2) - 0.5) * 0.3;
};

function frozen(c: Ctx) {
  flats(c, {
    lay: (_x, y) => -0.16 * clamp01((y - HY - 60) / 60),
    sky: EVENING_SKY,
  });
  // Low reeds on the far bank, kept under the idol's steps.
  for (const [k, dy, w, h, seed] of [
    [0.315, 88, 190, 74, 450],
    [0.4, 80, 120, 44, 451],
    [0.6, 82, 150, 50, 452],
    [0.69, 90, 210, 84, 453],
  ] as const)
    reedsAtDusk(c, W * k, HY + dy, w, h, seed);
  poolIce(c, { x: W * 0.2, y: HY + 70, w: W * 0.6, h: 310 }, pool);
  iceLines(c, [
    [W * 0.385, HY + 200, 0.3],
    [W * 0.6, HY + 276, 2.7],
    [W * 0.545, HY + 160, 0.1],
  ]);
  longShade(c, DUSK.sun, { x: W * 0.455, y: HY + 266, w: 250, long: 0.34 });
  iceBoulder(c, W * 0.455, HY + 262, 250);
  for (const [k, dy, w, h, seed] of [
    [0.255, 150, 260, 290, 454],
    [0.185, 210, 330, 430, 455],
    [0.09, 250, 300, 360, 456],
    [0.755, 168, 240, 250, 457],
    [0.83, 230, 360, 400, 458],
    [0.93, 200, 260, 300, 459],
  ] as const)
    reedsAtDusk(c, W * k, HY + dy, w, h, seed);
  evening(c);
}

/** The path stays firm; the hollow on the right is full. */
const marshLay: Lay = (x, y) => {
  const u = (x - W * 0.665) / (W * 0.105),
    v = (y - (HY + 236)) / 92;
  const hollow = clamp01(1.15 - Math.hypot(u, v)) * 0.6;
  return hollow - 0.13 * clamp01((y - HY - 80) / 70);
};

function marsh(c: Ctx) {
  flats(c, { lay: marshLay, sky: EVENING_SKY });
  strandline(c, 460, { foot: 820, lay: marshLay });
  for (const [k, dy, w, h, seed] of [
    [0.29, 104, 200, 120, 461],
    [0.375, 88, 130, 56, 462],
    [0.6, 90, 160, 66, 463],
    [0.7, 112, 240, 170, 464],
    [0.79, 140, 280, 300, 465],
    [0.225, 160, 280, 310, 466],
    [0.13, 220, 340, 440, 467],
    [0.04, 180, 240, 330, 468],
    [0.88, 226, 320, 420, 469],
    [0.97, 190, 240, 300, 470],
  ] as const)
    reedsAtDusk(c, W * k, HY + dy, w, h, seed);
  for (const [k, dy, s, under, seed] of [
    [0.641, 206, 58, 0.45, 471],
    [0.728, 214, 64, 0.6, 472],
    [0.612, 282, 74, 0.35, 473],
    [0.7, 306, 82, 0.55, 474],
  ] as const)
    seedling(c, W * k, HY + dy, s, seed, { under, water: EVENING_SKY.high });
  evening(c);
}

const NEAR_REED = { w: 620, h: 900 } as const;
function nearReed(c: Ctx) {
  outOfFocus(c, 9, (s) => reeds(s, 150, 930, 250, 860, 480));
  relight(c, 0, H, SHALLOWS.duskShade, SHALLOWS.duskShade);
}

const NEAR_POT = { w: 640, h: 900 } as const;
function nearPot(c: Ctx) {
  seedling(c, 290, 1010, 300, 481, { under: 0.78, water: EVENING_SKY.high });
  relight(c, 400, H, SHALLOWS.duskLight, SHALLOWS.duskShade);
}

export const SHALLOWS_MARSH_SET = {
  id: "shallows-marsh",
  pictures: {
    "shallows-pool": { w: W, h: H, scale: DEN_SCALE, paint: frozen },
    "shallows-marsh": { w: W, h: H, scale: DEN_SCALE, paint: marsh },
    "shallows-reed": { ...NEAR_REED, scale: DEN_SCALE, paint: nearReed },
    "shallows-pot": { ...NEAR_POT, scale: DEN_SCALE, paint: nearPot },
  },
} satisfies ScenerySet;
