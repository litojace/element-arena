import type { PartViews } from "../animation/rig";
import type { Follow } from "../fx-kits";
import type { Pt } from "../ultimate-fx/lightning";

/**
 * Where a champion's moves leave its body, as it is posed now: one table for
 * all of them, so new bodies change these numbers and no move. Each point is
 * a rig part and a place in the champion's art as seen from the front
 * (200 across); the rig turns it with the fighter. Where the art from the
 * side or the back isn't the front mirrored, the point has its own place
 * there too (`PartViews`; the side is drawn facing left).
 */
type Part = Parameters<NonNullable<Follow["part"]>>[0];
type Landmark = readonly [part: Part, x: number, y: number, views?: PartViews];

const LANDMARKS = {
  voltkit: {
    tail: ["tail", 159, 97, { side: [157, 111], back: [48, 122] }],
    pawL: ["armL", 72, 150, { side: [80, 151], back: [76, 151] }],
    pawR: ["armR", 128, 150, { side: [110, 151], back: [124, 151] }],
  },
  coilemur: { tail: ["tail", 165, 69, { back: [42, 69] }] },
  cindrake: {
    crest: ["flame", 104, 30],
    /** The flame at the tip of its tail. */
    tail: ["tail", 161, 118, { side: [162, 121], back: [42, 133] }],
  },
  /** The flame at the tip. */
  pyranda: { tail: ["tail", 150, 92, { side: [149, 92], back: [51, 92] }] },
  sunbara: { yuzu: ["flame", 101, 28, { side: [97, 28] }] },
} as const satisfies Record<string, Record<string, Landmark>>;
type Landmarks = typeof LANDMARKS;

/** One of a champion's landmarks in the world; none if it isn't drawn. */
export function landmark<C extends keyof Landmarks>(
  at: Follow | undefined,
  champion: C,
  name: keyof Landmarks[C],
): Pt | undefined {
  const [part, x, y, views] = LANDMARKS[champion][name] as Landmark;
  return at?.part?.(part, x, y, views);
}

/** The champions whose moves leave a paw. */
type Pawed = {
  [C in keyof Landmarks]: Landmarks[C] extends { pawL: Landmark } ? C : never;
}[keyof Landmarks];
/** The paw nearer to what a champion aims at. */
export function pawToward(
  at: Follow | undefined,
  champion: Pawed,
  aim: number,
): Pt | undefined {
  const reach = (p: Pt) => p.x * Math.cos(aim) + p.y * Math.sin(aim);
  return [landmark(at, champion, "pawL"), landmark(at, champion, "pawR")]
    .filter((p) => !!p)
    .sort((p, q) => reach(q) - reach(p))[0];
}
