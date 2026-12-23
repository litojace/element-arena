/**
 * Pearlwater Shallows' trail (land.ts says what the two layers are): the
 * comic's afternoon sky and turquoise sea with the reef in it; the Flats at
 * low tide down from the shore, wetter under the lily pans, in the marsh
 * and where the current runs, and under the Lagoon at the end; the
 * boardwalk on its posts, turning to the Idol Causeway, which lands at the
 * foot of the idol's steps. Once Tidelotl is won the tide is in over it all
 * (high-tide.ts).
 */
import {
  castShade,
  clamp01,
  css,
  mix,
  tone,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  flats,
  scallop,
  seaStar,
  weedClump,
} from "../../../../comic/scenery/paint/shallows-flats";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import {
  reefRock,
  shallowsSea,
  shallowsSky,
} from "../../../../comic/scenery/paint/shallows-sea";
import { post } from "../../../../comic/scenery/paint/shallows-wood";

import { FRAME, HORIZON } from "../../../../comic/scenery/vale-frame";
import { roadYAt } from "../../trail-layout";
import { sceneOf, type TrailSceneId } from "../../trail-scenes";
import { FAR_W, type TrailLand } from "../land";
import { contactShadows, paintProps } from "../prop-paint";
import {
  TRAIL_H,
  TRAIL_HORIZON,
  toUnits,
  type TrailFrame,
} from "../trail-frame";
import { placeScenes, roadHalf, type Placement } from "../trail-placement";
import type { PropKind } from "../trail-props";
import { scatter } from "../scatter";
import { terrace, type Paving } from "../terrace";
import { road, roadLine } from "../trail-road";
import { fleet, HIGH_TIDE } from "./high-tide";
import { risenSea, roadShade, stoneFoam, WATERLINE } from "./risen-sea";
import { shallowsRoad } from "./road-look";
import { SHALLOWS_SHAPES, type ShallowsKind } from "./shapes";
import { foamLine, ripples } from "./shore";

/** The comic's horizon and the trail's, in painting units. */
const COMIC_HY = FRAME.h * HORIZON;
const HY = TRAIL_H * TRAIL_HORIZON;
/** How much deeper the trail's ground runs than the comic's. */
const GROUND_TALL = 1.3;

/** The reef out in the sea: across, below the horizon, size, seed, haze. */
const REEF = [
  [0.05, 20, 170, 36, 11, 0.4],
  [0.13, 26, 90, 20, 12, 0.36],
  [0.27, 22, 130, 24, 13, 0.42],
  [0.41, 18, 100, 18, 16, 0.45],
  [0.46, 28, 190, 40, 15, 0.34],
  [0.6, 22, 110, 24, 14, 0.4],
  [0.77, 26, 160, 34, 17, 0.36],
  [0.93, 20, 120, 24, 18, 0.42],
] as const;

function far(c: Ctx) {
  c.fillStyle = css(SHALLOWS.shoal);
  c.fillRect(0, 0, FAR_W, TRAIL_H);
  c.save();
  c.translate(0, HY - COMIC_HY);
  shallowsSky(c);
  shallowsSea(c, COMIC_HY + 150);
  for (const [k, dy, w, h, seed, haze] of REEF)
    reefRock(c, FAR_W * k, COMIC_HY + dy, w, h, seed, haze);
  c.restore();
}

/** How much wetter than the tide leaves it each scene's ground lies. */
const WET: Partial<Record<TrailSceneId, number>> = {
  lilyPans: 0.05,
  current: 0.06,
  marsh: 0.045,
};

/**
 * What stands in water keeps a pool round its foot: how wet, and how far it
 * reaches to each side, in the thing's own widths.
 */
const FOOTING: Partial<Record<PropKind, { wet: number; reach: number }>> = {
  reef: { wet: 0.42, reach: 0.62 },
  reeds: { wet: 0.08, reach: 0.62 },
  reedBed: { wet: 0.08, reach: 0.62 },
  seedling: { wet: 0.24, reach: 1.1 },
  ruinColumn: { wet: 0.42, reach: 1.2 },
  ruinStump: { wet: 0.42, reach: 1.2 },
  // The pool itself: the Flats' own water, their own shore round it.
  tidePool: { wet: 0.5, reach: 0.52 },
};

/** The Flats' lie along this trail, for the comic's painter: `x`, `y` its. */
function layOf(frame: TrailFrame, placements: readonly Placement[]) {
  const footings = placements.flatMap(({ kind, x, y, k }) => {
    const footing = FOOTING[kind];
    if (!footing) return [];
    const { wet, reach } = footing;
    const { w, h, flat } = SHALLOWS_SHAPES[kind as ShallowsKind];
    // What lies flat has its foot at its near bank.
    return [{ wet, x, y: flat ? y - (h * k) / 2 : y, half: w * k * reach }];
  });
  const stretch = frame.w / FRAME.w;
  const spots = frame.layout.spots.map((at) => toUnits(at));
  const [lairX, lairY] = spots[spots.length - 1];
  return (cx: number, cy: number) => {
    const x = cx * stretch,
      y = HY + (cy - COMIC_HY) * GROUND_TALL;
    let wet = 0;
    frame.ids.forEach((id, i) => {
      const more = WET[sceneOf(id)];
      if (more) wet += more * Math.exp(-(((x - spots[i][0]) / 190) ** 2));
    });
    let foot = 0;
    for (const f of footings) {
      const d = ((x - f.x) / f.half) ** 2 + ((y - f.y) / 13) ** 2;
      if (d < 6) foot += f.wet * Math.exp(-(d ** 2));
    }
    // The Lagoon: from a stop before the idol to the trail's end, all the
    // ground behind the causeway and what lies before it.
    const inside = clamp01((x - (lairX - 420)) / 260);
    const off = Math.abs(y - lairY) / 60;
    return wet + foot + inside * (0.1 + Math.min(1, off) * 0.12);
  };
}

/** What the tide left lying about. */
const LEAVINGS = [weedClump, scallop, seaStar] as const;

/** How high each of the landing's steps is. */
const LANDING_RISE = 9;

/** The landing at the foot of the idol's steps: two down to the Lagoon, the
 *  lower one under water when the tide is in. */
const landing = (tide: Tide): Paving => ({
  stone: SHALLOWS.ruin,
  lit: SHALLOWS.ruinLit,
  joint: mix(tone(SHALLOWS.ruinShade, -0.3), SHALLOWS.moss, 0.25),
  growth: SHALLOWS.weed,
  seed: 772,
  steps: {
    colour: SHALLOWS.ruinShade,
    lights: tide === "in" ? [-0.2] : [-0.2, -0.34],
    rise: LANDING_RISE,
  },
});

/** The boardwalk's posts, showing under its near edge down to the sand, or
 *  to the water. */
function posts(c: Ctx, frame: TrailFrame, until: number, tide: Tide) {
  const line = roadLine(frame.layout.bends);
  const shows = tide === "in" ? 16 : 25;
  for (let x = 34, i = 0; x < until; x += 118, i++) {
    const [px, py] = line.reduce((a, b) =>
      Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a,
    );
    const top = py + roadHalf(py),
      foot = top + shows;
    if (tide === "out")
      castShade(c, (s) => {
        s.beginPath();
        s.ellipse(px + 7, foot, 13, 3.5, 0, 0, Math.PI * 2);
        s.fill();
      });
    post(c, px, top, foot, 11, { seed: 760 + i, wet: 12, cap: false });
    if (tide === "in") {
      ripples(c, px, foot, 7);
      foamLine(c, px, foot, 7, 2.2, 760 + i);
    }
  }
}

/** The Flats with the tide out, and what it left on them. */
function ebbed(c: Ctx, frame: TrailFrame, placements: readonly Placement[]) {
  c.save();
  c.translate(0, HY);
  c.scale(frame.w / FRAME.w, GROUND_TALL);
  c.translate(0, -COMIC_HY);
  flats(c, { lay: layOf(frame, placements) });
  c.restore();
  scatter(
    frame,
    placements,
    { n: 90, seed: 733, top: HY + 110 },
    (x, y, k, i) =>
      LEAVINGS[i % 5 < 3 ? 0 : (i % 5) - 2](c, x, y, 7 * k, 740 + i),
  );
}

/** Foam along the causeway's foot, and along the landing's where it stands
 *  out before it. */
function lapStone(
  c: Ctx,
  { layout, w }: TrailFrame,
  causeway: number,
  steps: Placement | undefined,
) {
  const foot = (x: number) => {
    const y = roadYAt(layout.bends, x / TRAIL_H) * TRAIL_H;
    return y + roadHalf(y) + WATERLINE;
  };
  if (!steps) return stoneFoam(c, causeway, w, foot, 781);
  const [x, y] = toUnits(layout.spots[layout.spots.length - 1]);
  const half = (SHALLOWS_SHAPES.idolSteps.w * steps.k) / 2 + 40;
  const front = y + roadHalf(y) + 4 + LANDING_RISE;
  stoneFoam(c, causeway, x - half, foot, 781);
  stoneFoam(c, x - half, x + half, () => front, 782);
  stoneFoam(c, x + half, w, foot, 783);
}

/** Whether the sea is over the Flats. */
type Tide = "in" | "out";

const groundAt = (tide: Tide) => (c: Ctx, frame: TrailFrame) => {
  const { layout, w, ids } = frame;
  const { placements } = placeScenes(frame);
  const spots = layout.spots.map((at) => toUnits(at));
  // Behind the road in the water: before it, so no reflection falls on it.
  const wetBehind = (p: Placement) =>
    tide === "in" && p.kind in HIGH_TIDE && p.y < spots[p.stop][1];
  if (tide === "in") {
    risenSea(c, frame);
    paintProps(c, placements.filter(wetBehind), undefined, HIGH_TIDE);
    roadShade(c, frame);
  } else ebbed(c, frame, placements);
  // The boardwalk gives way to the causeway past the frozen pool.
  const pool = ids.findIndex((id) => sceneOf(id) === "frostPool");
  const causeway = pool < 0 ? w : spots[pool][0] + 60;
  posts(c, frame, causeway, tide);
  // On past the Keeper: the chapter's last comics stand there (trail-way.ts).
  road(c, layout.bends, w, shallowsRoad(causeway));
  const steps = placements.find((p) => p.kind === "idolSteps");
  if (steps)
    terrace(
      c,
      spots[spots.length - 1],
      {
        x: steps.x,
        y: steps.y,
        wide: SHALLOWS_SHAPES.idolSteps.w * steps.k,
      },
      landing(tide),
    );
  if (tide === "in") lapStone(c, frame, causeway, steps);
  const rest = placements.filter((p) => !wetBehind(p));
  // The sea takes no sharp shade: only what stands dry casts one.
  contactShadows(
    c,
    tide === "in" ? rest.filter((p) => !(p.kind in HIGH_TIDE)) : rest,
  );
  paintProps(c, rest, undefined, tide === "in" ? HIGH_TIDE : {});
  if (tide === "in") fleet(c, frame);
};

/** The sea is back once Tidelotl is won (../../trail-turns.ts). */
export const SHALLOWS_LAND: TrailLand = {
  far,
  ground: groundAt("in"),
  before: { ground: groundAt("out") },
};
