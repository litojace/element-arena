/**
 * What each of Pearlwater Shallows' trail scenes is made of (scene-item.ts
 * says how an item is laid along the road). The places are the region's own
 * (docs/story/chapter-2.md on claude/story-design, "The region"), in the
 * order its stages cross it.
 */
import { far, near, type SceneItem } from "../scene-item";
import type { PropKind } from "../trail-props";

/** Standing on the deck, just inside its near edge: low enough that nothing
 *  on it reaches up into the line the game draws along the road. */
const deck = (kind: PropKind, along: number, size = 1, group?: string) =>
  near(kind, along, -3, size, group);
/** Out on the sand before the deck, `past` its edge. */
const sand = (kind: PropKind, along: number, past: number, size = 1) =>
  near(kind, along, 34 + past, size);

export const SHALLOWS_SCENES = {
  // Driftdock, where the ladder comes down: houses on stilts, a lamp.
  driftdock: [
    far("house", -330, 20, 1.1, "houses"),
    far("harborHouse", -190, 8, 1, "houses"),
    far("lampPost", 145, 0, 1),
    far("boatHouse", 178, 70, 0.95, "houses"),
    deck("crate", -165, 0.86, "cargo"),
    deck("crabPot", -205, 0.95, "cargo"),
    near("mooring", 178, -3, 0.9),
  ],
  // The lily pans under the boardwalk, where Tidefin waits.
  lilyPans: [
    far("lilyPan", -180, 6, 1),
    far("reeds", -190, 70, 0.7, "reeds"),
    far("lilyPan", 180, 16, 1),
    far("reeds", 190, 86, 0.75, "reeds"),
    sand("scallop", -160, 6, 1.2),
    sand("weed", 170, 10),
  ],
  // The Flats at low tide, Coral's pearls still out on them.
  pearlFlats: [
    far("pearlClam", -165, 8, 1.1, "clams"),
    far("pearlClam", -200, 60, 0.8, "clams"),
    far("rowboat", 180, 8, 1.05),
    sand("seaStar", -150, 8, 1.3),
    sand("scallop", 150, 15, 1.3),
    sand("seaStar", 188, 20, 1.2),
  ],
  // The Pearl Bakery, the captain's one boat square on its roof.
  bakery: [
    far("bakery", -182, 6, 1),
    far("harborHouse", 196, 60, 0.8, "houses"),
    far("lampPost", 146, 0, 0.95),
    deck("crate", 141, 0.82, "cargo"),
    deck("crabPot", 171, 0.73, "cargo"),
  ],
  // The current: a pool the turning tide runs through, reef in it. The
  // Wreck stands across the ground to its right.
  current: [
    far("tidePool", -180, 6, 1),
    far("reef", -182, 64, 0.95),
    far("weed", -150, 104, 1.2),
    sand("reef", 178, 34, 0.7),
  ],
  // The Wreck, a rock of the reef in the pool past it.
  wreck: [
    far("wreck", -248, 14, 1),
    far("reef", 190, 22, 1),
    sand("anchor", -160, 44, 1.1),
    sand("reef", 178, 30, 0.7),
  ],
  // The Reed Marsh: reeds in rows back from the boardwalk and, before it,
  // the comic's seedlings (panel 7) in pots the tide is getting into, at
  // the foot of the reeds they were raised for.
  marsh: [
    far("reeds", -168, 8, 0.9, "reeds"),
    far("reedBed", -170, 92, 0.72, "reeds"),
    far("reedBed", 184, 8, 1, "reeds"),
    far("reedBed", 184, 104, 0.8, "reeds"),
    sand("reeds", -196, 50, 0.5),
    sand("seedling", -152, 41, 0.95),
    sand("reeds", 210, 56, 0.46),
    sand("seedling", 142, 41, 0.95),
    sand("seedling", 172, 50, 1.05),
  ],
  // The frozen pool with its boulder of ice standing on it, as in the comic
  // (panel 9); the causeway's first ruins past it.
  frostPool: [
    far("frostPool", -180, 8, 1),
    far("icePile", -178, 24, 0.86),
    far("ruinStump", 142, 4, 1, "ruins"),
    far("ruinColumn", 196, 16, 1, "ruins"),
    sand("reef", 180, 30, 0.7),
  ],
  // The Idol Steps at the Lagoon's rim: Tidelotl's stone idol behind the
  // stop at the causeway's end, the drowned colonnade past it.
  idolSteps: [
    far("idolSteps", 0, 34, 0.98),
    far("ruinColumn", 330, 20, 1.15, "ruins"),
    far("ruinStump", 395, 6, 1.1, "ruins"),
    far("ruinColumn", 470, 40, 1, "ruins"),
    far("reef", 580, 14, 1.2),
  ],
} satisfies Record<string, readonly SceneItem[]>;
