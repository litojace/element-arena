/**
 * Which stretch of the Peaks' trail is which (chapter 6): each stop's
 * scene, where it stands and how far its own land runs, so the ground, the
 * road and what rises behind them all change at the same places.
 */
import { clamp01, fbm } from "../../../../comic/scenery/paint/brush";
import { sceneOf, type TrailSceneId } from "../../trail-scenes";
import { toUnits, type TrailFrame } from "../trail-frame";

/** Where the ground behind the road meets what rises over it. */
export const BACK_Y = 440;

/** What a stretch is laid with. */
export type Cover = "flags" | "sand" | "ash" | "leaves";
const COVER: Partial<Record<TrailSceneId, Cover>> = {
  hearthhollow: "flags",
  redCanyon: "sand",
  emberRain: "sand",
  firstHearth: "flags",
  chestnutGrove: "leaves",
};

export interface Zone {
  scene: TrailSceneId;
  /** Its stop, in painting units. */
  x: number;
  y: number;
  /** Its land: halfway to its neighbours. */
  x0: number;
  x1: number;
  cover: Cover;
}

export function zonesOf(frame: TrailFrame): Zone[] {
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
      cover: COVER[scene] ?? "ash",
    };
  });
}

/** The first zone of `scene`; a chapter without it paints none of it. */
export const zoneOf = (zones: readonly Zone[], scene: TrailSceneId) =>
  zones.find((z) => z.scene === scene);

/** How far one cover runs into the next, in painting units. */
const MIX = 46;

/**
 * The covers at (x, y) and how much of each: one, or two where they meet,
 * along a line that wanders.
 */
export function coversAt(zones: readonly Zone[], x: number, y: number) {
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
