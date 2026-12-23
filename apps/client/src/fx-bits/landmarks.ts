import type { Follow } from "../fx-kits";
import type { Pt } from "../ultimate-fx/lightning";

/**
 * Where a champion's moves leave its body, as it is posed now: one table for
 * all of them, so new bodies change these numbers and no move. Each point is
 * a rig part and a place in the champion's art as seen from the front
 * (200 across); the rig turns it with the fighter.
 */
type Part = Parameters<NonNullable<Follow["part"]>>[0];
type Landmark = readonly [part: Part, x: number, y: number];

const LANDMARKS = {
  voltkit: {
    tail: ["tail", 168, 84],
    pawL: ["armL", 72, 136],
    pawR: ["armR", 128, 136],
  },
  coilemur: { tail: ["tail", 165, 69] },
  // Its snout is long: seen from the side, the mouth is at the tip of it, or
  // on the edge of its jaw for what leaves it downward.
  pangrove: {
    mouth: ["head", 100, 112],
    snout: ["head", 55, 107],
    jaw: ["head", 54, 115],
  },
  duskveil: { lantern: ["tail", 180, 118] },
  shadopus: { siphon: ["head", 100, 112], hips: ["body", 100, 150] },
} as const satisfies Record<string, Record<string, Landmark>>;
type Landmarks = typeof LANDMARKS;

/** One of a champion's landmarks in the world; none if it isn't drawn. */
export function landmark<C extends keyof Landmarks>(
  at: Follow | undefined,
  champion: C,
  name: keyof Landmarks[C],
): Pt | undefined {
  const [part, x, y] = LANDMARKS[champion][name] as Landmark;
  return at?.part?.(part, x, y);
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
