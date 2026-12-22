/**
 * The ground under the Coliseum the finale's last three stages are fought on
 * (docs/story/finale.md: "the same floor"), painted whole by
 * scripts/story-paint: the Roots' hall (roots.ts) looked down on. Trodden
 * earth, the paving of the Coliseum's first floor worn through it, and the
 * hall's roots all round for a wall.
 *
 * Two pictures of one painting: `roots-court-floor`, the court itself,
 * sharp; and `roots-court-world`, everything out to the edges a camera ever
 * sees, softer. `roots-court-stones` is what stands on it in First Tussle's
 * hunt, `roots-court-lights` what wakes as the notes are sung.
 */
import { LIGHT_SHEET } from "../roots-court-lights-frame";
import {
  ROOTS_COURT_EDGE,
  ROOTS_WORLD_DENSITY,
  STONE_SHEET,
} from "../roots-court-frame";
import { wallFoot } from "../roots-frame";
import { ROOTS } from "./roots-palette";
import { lit, reaches } from "./roots-light";
import { bedded, type Seam } from "./roots-hall";
import { freshHeap } from "./roots-burrow";
import { hoofprints, nest } from "./roots-nest";
import { fern, sittingStone, wateringCan } from "./roots-props";
import { footShade } from "./roots-shadows";
import { buriedArch, fallenBlock } from "./roots-stone";
import {
  COURT,
  WORLD,
  OFF,
  TOP,
  light,
  near1,
  solid,
  outside,
} from "./roots-court-place";
import { courtLights } from "./roots-court-lights";
import { cracks } from "./roots-court-cracks";
import { earth, paving, mossPatches, crumbs } from "./roots-court-ground";
import {
  TRUNKS,
  trunk,
  ringOfRoots,
  longRoot,
  creepers,
} from "./roots-court-roots";
import { standingStones } from "./roots-court-stones";
import { type ScenerySet } from "./scene-picture";
import { bloom, clamp01, fbm, grain, mix, rng, type Ctx } from "./brush";

/**
 * The back of the hall over the court: its earth wall and the old arches.
 * They are the hall's own (roots-hall.ts), stood on the court's far edge.
 */
const BACK = TOP - 74;
const ARCHES = [
  { x: 1330, w: 330, sunk: 16, filled: 0.42, slope: 1, seed: 1 },
  {
    x: 1960,
    w: 300,
    sunk: 30,
    fallen: [5, 8] as const,
    filled: 0.6,
    slope: -0.9,
    seed: 2,
  },
  { x: 2470, w: 340, sunk: 70, filled: 0.3, slope: 0.5, seed: 3 },
];
const wallAt = (x: number) =>
  BACK +
  ((x - light.x) / (WORLD.w / 2)) ** 2 * 190 +
  (fbm(x / 60, 5, 283, 3) - 0.5) * 16;
function backWall(c: Ctx) {
  const top = WORLD.y + OFF.y;
  c.beginPath();
  c.moveTo(0, top);
  for (let x = 0; x <= WORLD.w; x += 12) c.lineTo(x, wallAt(x));
  c.lineTo(WORLD.w, top);
  c.closePath();
  grain(c, { x: 0, y: top, w: WORLD.w, h: 560 }, 2, (x, y) => {
    const up = (wallAt(x) - y) / 360;
    const bed = fbm(
      x / 800,
      up * 7 + fbm(x / 240, up * 3, 285, 3) * 1.6,
      287,
      4,
    );
    const clods = fbm(x / 32, y / 24, 289, 4) - 0.5;
    const k = (bed - 0.5) * 1.6 + clods * 0.9 - up * 0.7;
    return solid(
      mix(
        lit(ROOTS.earth, ROOTS.earthLit, ROOTS.earthDeep, near1(k), x, y),
        ROOTS_COURT_EDGE,
        clamp01(up) * 0.7,
      ),
    );
  });
  // Stones and amber in its beds.
  const r = rng(293);
  for (const [up, from, to, many, amber] of [
    [0.3, 0.03, 0.3, 9, false],
    [0.5, 0.42, 0.97, 13, false],
    [0.24, 0.45, 0.5, 5, true],
    [0.42, 0.75, 0.8, 5, true],
  ] as readonly Seam[])
    for (let i = 0; i < many; i++) {
      const x = WORLD.w * (from + ((to - from) * (i + r())) / many);
      const y = wallAt(x) - (up + (r() - 0.5) * 0.12) * 360;
      bedded(c, x, y, (amber ? 9 : 6) + r() ** 2 * 18, 400 + i * 7, amber);
    }
  for (const arch of ARCHES) {
    c.save();
    c.translate(0, wallAt(arch.x) + 6 - wallFoot(arch.x));
    buriedArch(c, arch);
    c.restore();
  }
  // The dark at the wall's foot.
  for (let x = 0; x <= WORLD.w; x += 90)
    bloom(c, x, wallAt(x) + 6, 120, 26, ROOTS.earthDeep, 0.5);
}

/** What lies about past the ring: the hall's own things, where it has them. */
function things(c: Ctx) {
  hoofprints(c, 2960, 720, 330);
  footShade(c, 2960, 740, 230, 0.75);
  nest(c, 2960, 730, 360);
  footShade(c, 3150, 590, 160, 0.7);
  sittingStone(c, 3160, 600, 240);
  footShade(c, 2830, 640, 90, 0.65);
  wateringCan(c, 2836, 640, 110);
  footShade(c, 640, 860, 330, 0.7);
  freshHeap(c, 620, 880, 520, 190);
  for (const [x, y, s, seed] of [
    [2740, 330, 84, 11],
    [2822, 372, 52, 15],
    [700, 1080, 92, 19],
    [2420, 1220, 96, 23],
    [2530, 1262, 58, 27],
    [1320, 1240, 78, 31],
  ] as const) {
    footShade(c, x + s * 0.1, y + 3, s, 0.65);
    fallenBlock(c, x, y, s, seed);
  }
  for (const [x, y, s, seed] of [
    [2720, 700, 84, 41],
    [880, 1010, 76, 42],
    [2660, 1150, 92, 43],
    [1560, 1200, 74, 44],
    [820, 430, 66, 45],
    [2050, 1190, 60, 46],
  ] as const) {
    footShade(c, x, y, s * 0.6);
    fern(c, x, y, s, seed);
  }
}

/** The light ends: the world goes dark towards its edges. */
function dark(c: Ctx) {
  c.beginPath();
  c.rect(0, WORLD.y + OFF.y, WORLD.w, WORLD.h);
  grain(c, { x: 0, y: WORLD.y + OFF.y, w: WORLD.w, h: WORLD.h }, 8, (x, y) => {
    const side = Math.max(0, (outside(x, y) - 60) / 620);
    const edge = clamp01(
      1 -
        Math.min(
          x,
          WORLD.w - x,
          y - WORLD.y - OFF.y,
          WORLD.y + OFF.y + WORLD.h - y,
        ) /
          150,
    );
    const a = clamp01(side * 0.8 * (1.1 - reaches(x, y)) + edge ** 1.6);
    return [...ROOTS_COURT_EDGE, a * 255];
  });
}

function world(c: Ctx) {
  earth(c);
  cracks(c);
  paving(c);
  mossPatches(c);
  crumbs(c);
  backWall(c);
  const [far, near] = [
    TRUNKS.filter((t) => t.foot < TOP),
    TRUNKS.filter((t) => t.foot >= TOP),
  ];
  for (const t of far) trunk(c, t);
  creepers(c);
  ringOfRoots(c);
  longRoot(c);
  things(c);
  for (const t of near) trunk(c, t);
  dark(c);
}

export const ROOTS_COURT_SET = {
  id: "roots-court",
  pictures: {
    "roots-court-floor": {
      w: COURT.w,
      h: COURT.h,
      opaque: true,
      scale: 1.5,
      paint(c) {
        c.translate(-OFF.x, -OFF.y);
        world(c);
      },
    },
    "roots-court-world": {
      w: WORLD.w,
      h: WORLD.h,
      opaque: true,
      scale: ROOTS_WORLD_DENSITY,
      paint(c) {
        c.translate(-WORLD.x - OFF.x, -WORLD.y - OFF.y);
        world(c);
      },
    },
    "roots-court-stones": {
      ...STONE_SHEET,
      scale: 1.5,
      paint: (c) => standingStones(c, OFF),
    },
    "roots-court-lights": {
      ...LIGHT_SHEET,
      opaque: true,
      paint: (c) =>
        courtLights(c, (on) => {
          on.translate(-OFF.x, -OFF.y);
          world(on);
        }),
    },
  },
} satisfies ScenerySet;
