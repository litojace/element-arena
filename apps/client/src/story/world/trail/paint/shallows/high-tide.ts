/**
 * The Shallows once Tidelotl has given the sea back (docs/story/chapter-2.md:
 * "the tide keeps its hours, the boats come down off the roofs"): the same
 * places with the tide in. The water stands just under the boardwalk, so what
 * stood on the sand wades in it, what lay on the sand is under it, and what
 * floats is afloat. Nothing moves: every prop keeps its place on the road.
 */
import type { Ctx, RGB } from "../../../../comic/scenery/paint/brush";
import { boatOnWater } from "../../../../comic/scenery/paint/shallows-boats";
import { DRIFTDOCK } from "../../../../comic/scenery/paint/shallows-driftdock";
import { standIn } from "../../../../comic/scenery/paint/shallows-mirror";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import { stiltHouse } from "../../../../comic/scenery/paint/shallows-village";
import { roadYAt } from "../../trail-layout";
import { sceneOf, type TrailSceneId } from "../../trail-scenes";
import { drawComic } from "../comic-prop";
import type { Stand } from "../stand";
import { depthScale, hazeAt } from "../trail-camera";
import { TRAIL_H, toUnits, type TrailFrame } from "../trail-frame";
import { roadHalf } from "../trail-placement";
import { borrowedAs, SHALLOWS_DRAW } from "./draw";
import { SHALLOWS_SHAPES, type ShallowsKind } from "./shapes";
import { foamLine, ripples } from "./shore";
import { floatingPads } from "./water";

type Draw = (c: Ctx, s: Stand) => void;

/** How strongly the sea gives back what stands in it. */
const MIRROR = 0.42;

/**
 * `draw` with the tide `sunk` units up it (at size 1): cut at the waterline,
 * its reflection under it, foam where the water breaks round it. `half` is
 * its half width there, in its own widths.
 */
const wading =
  (kind: ShallowsKind, sunk: number, half: number, draw: Draw): Draw =>
  (c, s) => {
    const y = s.y - sunk * s.k,
      rx = SHALLOWS_SHAPES[kind].w * s.k * half,
      ry = Math.min(rx * 0.12, 5 * s.k);
    /** The waterline: nearer us, so lower, in the middle. */
    const foot = (x: number) => {
      const u = (x - s.x) / rx;
      // Nothing of it stands wider than twice that: no water to fill there.
      if (Math.abs(u) > 2.2) return Infinity;
      return y + ry * Math.sqrt(Math.max(0, 1 - u * u));
    };
    ripples(c, s.x, y, rx * 0.8);
    standIn(c, foot, MIRROR, (own) => {
      own.beginPath();
      own.rect(s.x - rx * 3, 0, rx * 6, y);
      own.ellipse(s.x, y, rx, ry, 0, 0, Math.PI);
      own.clip();
      draw(own, s);
    });
    foamLine(c, s.x, y, rx, ry, s.seed);
  };

/** A boat afloat in its box: amidships, the water's level, its length. */
const BOAT = { x: 130, water: 84, long: 220 } as const;
const BOAT_BOX = { x: 0, y: 24, w: 260, h: 96 } as const;

/** A rowboat `long` units at size 1, riding at the stand's foot. */
function boat(c: Ctx, s: Stand, long: number, band: RGB) {
  const width = (long * s.k * BOAT_BOX.w) / BOAT.long;
  const under = BOAT_BOX.y + BOAT_BOX.h - BOAT.water;
  drawComic(
    c,
    {
      box: BOAT_BOX,
      paint: (own) =>
        boatOnWater(
          own,
          BOAT.x,
          BOAT.water,
          BOAT.long,
          { band, seed: s.seed, bow: s.flip ? -1 : 1 },
          () => {},
        ),
    },
    { ...s, y: s.y + (under * width) / BOAT_BOX.w },
    width,
    SHALLOWS.haze,
  );
}

/** A house of Driftdock's with the tide round its stilts, its roof its own
 *  again. */
const flooded = (
  kind: "house" | "boatHouse" | "harborHouse" | "bakery",
  n: number,
) => {
  const { boat: _down, ...house } = DRIFTDOCK[n];
  return wading(
    kind,
    3,
    0.44,
    borrowedAs(kind, (c) => stiltHouse(c, { ...house, flooded: true })),
  );
};

const wades = (kind: ShallowsKind, sunk: number, half: number) =>
  wading(kind, sunk, half, SHALLOWS_DRAW[kind]);
const under: Draw = () => {};

/** What the tide changes. What isn't here stands dry: the boardwalk's lamps
 *  and cargo, the idol on its landing. */
export const HIGH_TIDE: Partial<Record<ShallowsKind, Draw>> = {
  house: flooded("house", 0),
  boatHouse: flooded("boatHouse", 1),
  harborHouse: flooded("harborHouse", 2),
  bakery: flooded("bakery", 3),
  reeds: wades("reeds", 15, 0.3),
  reedBed: wades("reedBed", 13, 0.44),
  wreck: wades("wreck", 15, 0.4),
  reef: wades("reef", 8, 0.44),
  ruinColumn: wades("ruinColumn", 9, 0.42),
  ruinStump: wades("ruinStump", 9, 0.42),
  lilyPan: floatingPads,
  rowboat: (c, s) => boat(c, s, 86, SHALLOWS.paintCoral),
  // On the sea's floor again. The seedlings' pots went up on the roofs
  // (Coral's errand), out of the tide's way.
  pearlClam: under,
  seaStar: under,
  scallop: under,
  weed: under,
  anchor: under,
  tidePool: under,
  seedling: under,
};

/** The boats the flood had left on the roofs, down again by their houses:
 *  before the boardwalk, `along` from their stop, `past` its edge. */
const FLEET: readonly {
  scene: TrailSceneId;
  along: number;
  past: number;
  band: RGB;
  flip?: boolean;
}[] = [
  { scene: "driftdock", along: -205, past: 66, band: SHALLOWS.paintCoral },
  {
    scene: "driftdock",
    along: 214,
    past: 92,
    band: SHALLOWS.paintSun,
    flip: true,
  },
  { scene: "bakery", along: -196, past: 74, band: SHALLOWS.paintBlue },
  {
    scene: "bakery",
    along: 204,
    past: 104,
    band: SHALLOWS.paintCoral,
    flip: true,
  },
];

/** A boat's length at size 1. */
const FLEET_LONG = 78;

/** Where each of them rides, and what it covers with its reflection. */
export function fleetStands(frame: TrailFrame) {
  return FLEET.flatMap(({ scene, along, past, band, flip = false }, i) => {
    const stop = frame.ids.findIndex((id) => sceneOf(id) === scene);
    if (stop < 0) return [];
    const x = toUnits(frame.layout.spots[stop])[0] + along;
    const road = roadYAt(frame.layout.bends, x / TRAIL_H) * TRAIL_H;
    const y = road + roadHalf(road) + past * depthScale(road);
    const k = depthScale(y);
    const half = (FLEET_LONG * k) / 2;
    return [
      {
        band,
        stand: { x, y, k, seed: 790 + i, haze: hazeAt(y), flip },
        box: {
          x0: x - half,
          x1: x + half,
          y0: y - half * 0.7,
          y1: y + half * 0.35,
        },
      },
    ];
  });
}

export function fleet(c: Ctx, frame: TrailFrame) {
  for (const { stand, band } of fleetStands(frame))
    boat(c, stand, FLEET_LONG, band);
}
