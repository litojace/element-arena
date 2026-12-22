/**
 * Which floating stones carry the Heights' trail, and what joins them: each
 * stone holds one or two stops' scenes, its turf round the road, its rock
 * hanging into the cloud below the picture's foot.
 */
import {
  floatingStone,
  fullAt,
  meadow,
  type Crystal,
  type Stone,
} from "../../../../comic/scenery/paint/heights-stones";
import { DUSK } from "../../../../comic/scenery/paint/heights-light";
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import type { TrailSceneId } from "../../trail-scenes";
import { sceneOf } from "../../trail-scenes";
import { toUnits, type TrailFrame } from "../trail-frame";

interface Carrier {
  /** The scenes on it, first and last. */
  from: TrailSceneId;
  to: TrailSceneId;
  /** How far past those stops it reaches, west and east, in units. */
  west: number;
  east: number;
  /** Half its top's depth, back to front. */
  deep: number;
  /** Its east end rounds off by this (Stone's `fullEast`): nothing stands there. */
  fullEast?: number;
  crystals: readonly Crystal[];
}

const CARRIERS: readonly Carrier[] = [
  {
    from: "airDock",
    to: "pillowPort",
    west: 212,
    east: 206,
    deep: 134,
    crystals: [{ at: 0.42, down: 0.12, shards: 4, size: 0.9, lean: 0.2 }],
  },
  {
    from: "bridgeStone",
    to: "bridgeStone",
    west: 200,
    east: 200,
    deep: 116,
    crystals: [{ at: 0.56, down: 0.12, shards: 5, size: 0.95, lean: -0.25 }],
  },
  {
    from: "sheepField",
    to: "shepherds",
    west: 206,
    east: 206,
    deep: 134,
    crystals: [{ at: 0.52, down: 0.12, shards: 3, size: 0.9, lean: 0.1 }],
  },
  {
    from: "observatory",
    to: "starGarden",
    west: 206,
    east: 190,
    deep: 134,
    crystals: [
      { at: 0.4, down: 0.12, shards: 3, size: 0.8, lean: -0.2 },
      { at: 0.6, down: 0.12, shards: 5, size: 1, lean: 0.3 },
    ],
  },
  {
    from: "nestFoot",
    to: "cloudNest",
    west: 190,
    east: 640,
    deep: 140,
    fullEast: 1.35,
    crystals: [{ at: 0.45, down: 0.12, shards: 4, size: 1, lean: 0.15 }],
  },
];
/** The turf's rim runs this far inside its outline, on average. */
const RIM = 0.95;
/** Broad at its ends (heights-stones.ts), so a scene there has turf. */
const FULL = 0.55;

/** This trail's stones, west to east. */
export function stonesOf(frame: TrailFrame): Stone[] {
  const spotOf = (scene: TrailSceneId) => {
    const i = frame.ids.findIndex((id) => sceneOf(id) === scene);
    if (i < 0)
      throw new Error(
        `story trail: ${frame.chapter} has no stop in "${scene}", which carries one of its stones`,
      );
    return toUnits(frame.layout.spots[i]);
  };
  return CARRIERS.map(
    ({ from, to, west, east, deep, fullEast, crystals }, i) => {
      const [ax, ay] = spotOf(from),
        [bx, by] = spotOf(to);
      const x0 = ax - west,
        x1 = bx + east;
      return {
        x: (x0 + x1) / 2,
        y: (ay + by) / 2 - 4,
        rx: (x1 - x0) / 2 / RIM,
        ry: deep,
        depth: 170,
        seed: 211 + i * 17,
        full: FULL,
        fullEast,
        crystals,
      };
    },
  );
}

/** Where a stone's turf begins and ends along the road. */
export const spanOf = (s: Stone) =>
  [s.x - s.rx * RIM, s.x + s.rx * RIM] as const;

/** Whether something `half` as wide as it stands, foot at (x, y), is all on a stone's turf. */
export const standsOn = (s: Stone, x: number, y: number, half: number) => {
  // Well inside where the rim wears in.
  const across = (Math.abs(x - s.x) + half) / (s.rx * 0.92),
    back = Math.abs(y - s.y) / (s.ry * 0.86);
  const full = fullAt(s, x);
  return across ** (2 / full) + back ** (2 / full) <= 1;
};

export function paintStone(
  c: Ctx,
  s: Stone,
  keep: (x: number, y: number) => boolean,
) {
  floatingStone(c, s, DUSK);
  meadow(c, s, Math.round(s.rx * 0.8), DUSK, keep);
}
