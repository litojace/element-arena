import type { CharacterId } from "@arena/shared";
import type { PartViews } from "../animation/part-point";
import type { Follow } from "../fx-kits";
import type { Pt } from "../ultimate-fx/lightning";

/**
 * Where a champion's moves leave its body, as it is posed now: one table for
 * all of them, so new bodies change these numbers and no move. Each point is
 * a rig part and a place in the champion's art as seen from the front
 * (200 across); the rig turns it with the fighter. Where the art from the
 * side or the back isn't the front mirrored, the point has its own place
 * there too (`PartViews`; the side is drawn facing left).
 *
 * The numbers are the art's own units, before its proportions: a place read
 * off a finished picture first has `proportioned` undone.
 * tests/visual/landmarks.spec.ts holds every one to its champion's drawing.
 */
type Part = Parameters<NonNullable<Follow["part"]>>[0];
type Landmark = readonly [part: Part, x: number, y: number, views?: PartViews];

export const LANDMARKS = {
  voltkit: {
    tail: ["tail", 164, 92, { side: [164, 92], back: [36, 92] }],
    pawL: [
      "armL",
      59,
      152,
      { side: [61, 148], back: [59, 152], raised: [85, 156] },
    ],
    pawR: [
      "armR",
      141,
      152,
      { side: [95, 149], back: [141, 152], raised: [115, 156] },
    ],
  },
  tidefin: {
    /** The tip of the coral blade; the paw, in a costume that takes it off. */
    blade: [
      "armR",
      162,
      90,
      {
        side: [30, 112],
        back: [38, 90],
        skins: {
          "tidefin-stars-stripes": {
            front: [140, 148],
            side: [82, 148],
            back: [60, 148],
          },
        },
      },
    ],
    /** The roots of the gills, and between them, where the siphon goes in. */
    gillL: ["ears", 63, 89, { side: [122, 89], back: [63, 89] }],
    gillR: ["ears", 137, 89, { side: [122, 89], back: [137, 89] }],
    nape: ["ears", 100, 97, { side: [122, 97], back: [100, 97] }],
  },
  glacelle: {
    /** The tip of its near fin. */
    fin: ["armR", 168, 124, { side: [153, 126], back: [168, 124] }],
  },
  auralynx: {
    paw: [
      "armR",
      156,
      141,
      { side: [75, 143], back: [156, 141], raised: [115, 156] },
    ],
  },
  mystowl: {
    /** The jewel on its forehead, its third eye. */
    jewel: ["flame", 100, 56, { side: [78, 58] }],
    /** The middle of its body, which hovers. */
    belly: ["body", 100, 142],
  },
  astrabun: {
    // From the side the far paw is behind the belly.
    pawL: [
      "armL",
      73,
      155,
      { side: [100, 150], back: [128, 155], raised: [84, 154] },
    ],
    /** The paw round its little mallet. */
    pawR: ["armR", 141, 150, { side: [84, 150], back: [59, 150] }],
  },
  // Its snout is long: seen from the side, the mouth is at the tip of it, or
  // on the edge of its jaw for what leaves it downward.
  pangrove: {
    mouth: ["head", 100, 112],
    snout: ["head", 100, 112, { side: [57, 107] }],
    jaw: ["head", 100, 112, { side: [59, 113] }],
  },
  duskveil: { lantern: ["tail", 180, 118] },
  shadopus: { siphon: ["head", 100, 112], hips: ["body", 100, 150] },
  coilemur: { tail: ["tail", 160, 124, { side: [160, 124], back: [40, 124] }] },
  cindrake: {
    crest: ["flame", 102, 44, { side: [104, 44], back: [102, 44] }],
    /** The flame at the tip of its tail. */
    tail: ["tail", 172, 127, { side: [172, 127], back: [28, 127] }],
  },
  /** The flame at the tip. */
  pyranda: { tail: ["tail", 168, 92, { side: [168, 92], back: [32, 92] }] },
  sunbara: {
    yuzu: ["flame", 100, 41.5, { side: [99, 41.5], back: [100, 41.5] }],
  },
} as const satisfies Partial<Record<CharacterId, Record<string, Landmark>>>;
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
