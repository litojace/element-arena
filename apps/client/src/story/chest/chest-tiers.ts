/**
 * The star road's four chests, as data: each worth more than the last, and
 * told apart by its shape and what it is made of, never by size alone
 * (docs/story-rewards.md, "The chests"). chest-art.ts draws them.
 *
 * Units are the drawing's own (chest-draw.ts, BOX). Across, 0 is the
 * chest's middle. Up a body, 0 is its foot and 1 its mouth. On a lid, 0 is
 * its sill and up is negative.
 */

/** What a part is made of: its shaded, its own and its lit tone. */
export interface Material {
  lo: string;
  mid: string;
  hi: string;
}
/** The chapter's element, set as `--chest-el` by whoever shows a chest. */
export const ELEMENT = "var(--chest-el)";
const element = (share: number, into: string) =>
  `color-mix(in srgb, ${ELEMENT} ${share}%, ${into})`;
export const MATERIALS = {
  wood: { lo: "#6b4024", mid: "#a86d3c", hi: "#cf965a" },
  oak: { lo: "#4a251c", mid: "#7d452e", hi: "#a5623d" },
  iron: { lo: "#5a6370", mid: "#8a96a4", hi: "#c3ccd6" },
  brass: { lo: "#9a6722", mid: "#d8a244", hi: "#f8d98a" },
  gold: { lo: "#cc8e2c", mid: "#ffc940", hi: "#ffe690" },
  // Shaded with a warm plum, not black: black turns a yellow olive.
  enamel: {
    lo: element(66, "#5a2340"),
    mid: element(92, "#5a2340"),
    hi: element(70, "#fff"),
  },
} satisfies Record<string, Material>;

/** Bands of trim over the wood: how far out each pair sits, half as wide. */
interface Straps {
  at: number;
  half: number;
}
/** A line between boards: its path, how heavy, how dark. */
export interface Seam {
  d: string;
  w: number;
  a: number;
}
interface Rivets {
  at: number;
  /** Heights of each: up the body (0 to 1), or on the lid (negative). */
  ups: readonly number[];
}

export interface ChestTier {
  body: {
    /** Half as wide at the mouth, and at the foot; how tall. */
    half: number;
    foot: number;
    tall: number;
    of: keyof typeof MATERIALS;
    seams?: readonly Seam[];
    straps?: Straps;
    rivets?: Rivets;
    /** A band of trim along the foot, this far up. */
    base?: number;
    /** Raised panels either side of the lock. */
    panels?: true;
    /** Studs of trim cut as diamonds, this far out. */
    diamonds?: number;
  };
  lid: {
    /** Its outline from the front, and how high its top is. */
    d: string;
    top: number;
    seams?: readonly Seam[];
    straps?: Straps;
    rivets?: Rivets;
    /** A band of trim along the sill: how tall, how much of it lit. */
    band?: { tall: number; lit: number };
    /** The chapter's crest on top. */
    crest?: true;
  };
  trim: keyof typeof MATERIALS;
  lock: "plate" | "shield" | "gem";
  /** It stands on feet. */
  feet?: true;
}

export const CHEST_TIERS = [
  // A plain wooden box with iron straps, nearly flat on top.
  {
    body: {
      half: 14.5,
      foot: 14.5,
      tall: 10.5,
      of: "wood",
      seams: [
        { d: "M-22 -5.5H22", w: 0.9, a: 0.65 },
        { d: "M-4 -8h4M2.5 -2.5h5M-13 -2.9h2", w: 0.7, a: 0.4 },
      ],
      straps: { at: 8.6, half: 1.9 },
      rivets: { at: 8.6, ups: [0.7, 0.2] },
    },
    lid: {
      d: "M-14.5 0V-3Q-14.5 -8.4 -8.5 -8.8Q0 -10 8.5 -8.8Q14.5 -8.4 14.5 -3V0Z",
      top: 9.4,
      seams: [{ d: "M-20 -5.2H20", w: 0.9, a: 0.6 }],
      straps: { at: 8.6, half: 1.9 },
      rivets: { at: 8.6, ups: [-2.4] },
    },
    trim: "iron",
    lock: "plate",
  },
  // Dark oak under a high round lid, bound in brass.
  {
    body: {
      half: 15,
      foot: 14.2,
      tall: 12.5,
      of: "oak",
      seams: [{ d: "M-6 -20V2M6 -20V2", w: 0.8, a: 0.55 }],
      straps: { at: 12.6, half: 2.1 },
      rivets: { at: 12.4, ups: [0.72, 0.42] },
      base: 0.2,
    },
    lid: {
      d: "M-15 0V-3.4Q-15 -14 0 -14Q15 -14 15 -3.4V0Z",
      top: 14,
      seams: [{ d: "M-6 -30V0M6 -30V0", w: 0.8, a: 0.5 }],
      straps: { at: 9.4, half: 1.9 },
      rivets: { at: 9.4, ups: [-6.4] },
      band: { tall: 3.4, lit: 1.3 },
    },
    trim: "brass",
    lock: "shield",
  },
  // Gold all over, its lid cut in facets, a gem of the element for a lock.
  {
    body: {
      half: 16,
      foot: 13.4,
      tall: 12,
      of: "gold",
      panels: true,
    },
    lid: {
      d: "M-16 0V-3.6L-10.4 -12H10.4L16 -3.6V0Z",
      top: 12,
      seams: [{ d: "M-6 -12L-7.6 -3.6M6 -12L7.6 -3.6", w: 0.9, a: 0.7 }],
      band: { tall: 3.6, lit: 1.4 },
    },
    trim: "gold",
    lock: "gem",
    feet: true,
  },
  // The element's own enamel framed in gold, its crest on a shaped lid.
  {
    body: {
      half: 17.5,
      foot: 15,
      tall: 12.8,
      of: "enamel",
      straps: { at: 15.6, half: 2.2 },
      base: 0.18,
      diamonds: 8.8,
    },
    lid: {
      d: "M-17.5 0V-3Q-16.9 -7.6 -12.5 -8Q-7 -8.6 -5.4 -12.4Q0 -15 5.4 -12.4Q7 -8.6 12.5 -8Q16.9 -7.6 17.5 -3V0Z",
      top: 13.6,
      straps: { at: 12.6, half: 1.7 },
      band: { tall: 3, lit: 1.2 },
      crest: true,
    },
    trim: "gold",
    lock: "shield",
    feet: true,
  },
] as const satisfies readonly ChestTier[];

/**
 * Which of the four a chapter's chest is, from the stars it takes: its last
 * is always the grandest, the others go up in order.
 */
export function chestTier(
  chests: readonly { stars: number }[],
  stars: number,
): number {
  const last = CHEST_TIERS.length - 1;
  if (chests.every((c) => c.stars <= stars)) return last;
  return Math.min(last - 1, chests.filter((c) => c.stars < stars).length);
}
