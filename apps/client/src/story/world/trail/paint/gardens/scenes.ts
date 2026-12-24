/**
 * What each of Inkwell Gardens' trail scenes is made of (scene-item.ts says
 * how an item is laid along the road). The places are the region's own
 * (docs/story/chapter-3.md on claude/story-design, "The region"), in the
 * order its stages cross it, from the water up to the Lantern Yard.
 */
import { far, near, type SceneItem } from "../scene-item";
import type { PropKind } from "../trail-props";

/** Facing the other way. */
const turned = (item: SceneItem): SceneItem => ({ ...item, flip: true });
/** A stone lantern on the grass before the road, lighting it: its top clear
 * of the line the game draws along the road. */
const lantern = (along: number, size = 0.8) =>
  near("stoneLantern", along, 32, size);
/** Low things on the grass before the road. */
const before = (kind: PropKind, along: number, past = 14, size = 1) =>
  near(kind, along, past, size);

/** Farther out on the lawn, below the small comics' rings. */
const lawn = (kind: PropKind, along: number, size = 1) =>
  near(kind, along, 74, size);

/** A tree standing back from the road. */
const tree = (kind: PropKind, along: number, back: number, size = 1) =>
  far(kind, along, back, size, "trees");
/** Out past its house's end, in the gap between two scenes. */
const inGap = (item: SceneItem): SceneItem => ({ ...item, between: true });

export const GARDENS_SCENES = {
  // The jetty: Tidefin's boat tied up, the quay's first lantern.
  jetty: [
    far("mooredBoat", -350, 14, 1),
    lantern(-140),
    far("rowHouse", 181, 14, 1, "houses"),
    tree("cherry", -180, 26, 1.05),
    tree("evergreen", 172, 110, 1),
    tree("cherry", 181, 196, 0.86),
    before("shrub", 170),
    before("shrub", -190, 20, 0.85),
  ],
  // Roofs over the quay, where Duskveil keeps watch.
  quayRoofs: [
    lantern(-134),
    far("tallHouse", -181, 16, 1, "houses"),
    far("tallHouse", 181, 14, 1, "houses"),
    lantern(134),
    tree("evergreen", 160, 122, 1.05),
    tree("cherry", -170, 150, 1),
    lawn("shrub", 160),
    lawn("lilyPond", -181, 0.9),
  ],
  // The hedge maze: a corner of it each side, a cat cut from the green in
  // its ways; one of the two has a cat on its hedge that is not green.
  maze: [
    far("hedgeMaze", -181, 8, 1),
    turned(far("mazeCopy", 181, 8, 1)),
    before("topiaryCat", -155, 42, 0.8),
  ],
  // Teahouse Row: Wick's door, lanterns on their cord across the way.
  teahouseRow: [
    far("rowHouse", -181, 12, 1, "houses"),
    lantern(134),
    far("lanternLine", 181, 6, 1),
    tree("cherry", 164, 84, 1.05),
    tree("maple", -172, 104, 1.05),
    tree("evergreen", -204, 156, 0.95),
    lawn("shrub", 172),
    lawn("lilyPond", -172, 0.9),
  ],
  // The tall roofs, a copy up on one of them.
  highRoofs: [
    far("roofCopy", -181, 14, 1, "houses"),
    far("tallHouse", 181, 14, 1, "houses"),
    lantern(-134),
    tree("maple", 172, 130, 1.1),
    tree("cherry", -172, 170, 1),
    lawn("lilyPond", -172, 0.9),
    lawn("shrub", 176),
  ],
  // The Lantern Workshop, its lanterns out to dry.
  workshop: [
    far("workshop", -182, 12, 1.02, "houses"),
    far("lanternLine", 181, 8, 1),
    inGap(tree("cherry", -237, 156, 0.7)),
    tree("evergreen", 200, 180, 0.95),
    lawn("shrub", -170),
    lantern(170),
  ],
  // The teahouse, the bridge over its lily pond, cherries in flower.
  teahouse: [
    far("teahouse", -250, 12, 1),
    far("bridge", 226, 32, 1.05),
    tree("maple", -167, 164, 0.96),
    tree("cherry", 172, 78, 1.1),
    tree("evergreen", 200, 160, 0.95),
    lawn("lilyPond", 172, 0.9),
    lantern(-160),
    lawn("shrub", -205, 0.85),
  ],
  // Under the Yard's wall: more of them, watching.
  yardWall: [
    far("hedgeCopy", -170, 134, 0.95),
    tree("maple", -160, 196, 1),
    far("yardPost", 142, 6, 1),
    far("yardWall", 184, 40, 0.95, "yard"),
    tree("cherry", 178, 96, 1.1),
    far("topiaryCat", -150, 14, 0.8),
    lawn("shrub", 176),
  ],
  // The Lantern Yard's gate behind the stop at the road's end, Inkpurr on
  // its roof; the wall goes on past it.
  lanternYard: [
    far("yardGate", 0, 30, 0.98),
    far("yardRun", 396, 31, 1),
    far("yardEnd", 960, 32, 1),
    tree("cherry", 330, 60, 1.3),
    tree("evergreen", 450, 66, 1.25),
    tree("maple", 560, 60, 1.3),
    tree("cherry", 700, 66, 1.25),
    tree("maple", 850, 62, 1.2),
    tree("evergreen", 985, 68, 1.3),
    tree("cherry", 1130, 60, 1.25),
    before("topiaryCat", 414, 42, 0.85),
    lawn("shrub", 480),
  ],
} satisfies Record<string, readonly SceneItem[]>;
