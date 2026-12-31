/**
 * Which stretch of a trail is which: each stop's scene, where it stands and
 * how far its own land runs, so a place's ground, its road and what rises
 * behind them all change at the same places. What a stretch can be laid
 * with is the place's own (peaks/zones.ts, coilworks/zones.ts).
 */
import {
  clamp01,
  fbm,
  mix,
  type RGB,
} from "../../../comic/scenery/paint/brush";
import { sceneOf, type TrailSceneId } from "../trail-scenes";
import { toUnits, type TrailFrame } from "./trail-frame";

export interface Zone<Cover extends string = string> {
  scene: TrailSceneId;
  /** Its stop, in painting units. */
  x: number;
  y: number;
  /** Its land: halfway to its neighbours. */
  x0: number;
  x1: number;
  cover: Cover;
}

/** The trail's zones, each laid with its scene's cover, or with `rest`. */
export function zonesOf<Cover extends string>(
  frame: TrailFrame,
  covers: Partial<Record<TrailSceneId, Cover>>,
  rest: Cover,
): Zone<Cover>[] {
  const spots = frame.layout.spots.map((at) => toUnits(at));
  return frame.ids.map((id, i) => {
    const scene = sceneOf(id);
    const [x, y] = spots[i];
    return {
      scene,
      x,
      y,
      x0: i ? (spots[i - 1][0] + x) / 2 : 0,
      x1: i < spots.length - 1 ? (x + spots[i + 1][0]) / 2 : frame.w,
      cover: covers[scene] ?? rest,
    };
  });
}

/** The first zone of `scene`; a chapter without it paints none of it. */
export const zoneOf = <Cover extends string>(
  zones: readonly Zone<Cover>[],
  scene: TrailSceneId,
) => zones.find((z) => z.scene === scene);

/** How far one cover runs into the next, in painting units. */
const MIX = 46;

/**
 * The covers at (x, y) and how much of each: one, or two where they meet,
 * along a line that wanders.
 */
export function coversAt<Cover extends string>(
  zones: readonly Zone<Cover>[],
  x: number,
  y: number,
) {
  const at =
    x +
    (fbm(x / 90, y / 34, 611, 3) - 0.5) * 170 +
    (fbm(x / 15, y / 9, 612, 3) - 0.5) * 46;
  const i = Math.max(
    0,
    zones.findIndex((z) => at < z.x1),
  );
  const own = zones[i],
    next = zones[i + 1];
  const into = next ? clamp01((at - own.x1 + MIX) / MIX) : 0;
  return !next || next.cover === own.cover || !into
    ? ([[own.cover, 1]] as const)
    : ([
        [own.cover, 1 - into],
        [next.cover, into],
      ] as const);
}

/** The colour at (x, y) of what is laid there, `of` each cover. */
export function laidAt<Cover extends string>(
  zones: readonly Zone<Cover>[],
  x: number,
  y: number,
  of: (cover: Cover) => RGB,
): RGB {
  const [[first, a], next] = coversAt(zones, x, y);
  return next ? mix(of(first), of(next[0]), 1 - a) : of(first);
}
