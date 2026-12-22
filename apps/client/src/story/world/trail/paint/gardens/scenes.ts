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
/** A stone lantern at the road's far edge, lighting it. */
const lantern = (along: number, size = 1) =>
  far("stoneLantern", along, 3, size);
/** Low things on the grass before the road. */
const before = (kind: PropKind, along: number, past = 14, size = 1) =>
  near(kind, along, past, size);

/** A tree standing back from the road. */
const tree = (kind: PropKind, along: number, back: number, size = 1) =>
  far(kind, along, back, size, "trees");

export const GARDENS_SCENES = {
  // The jetty: Tidefin's boat tied up, the quay's first lantern.
  jetty: [
    far("rowboat", -350, 14, 1),
    lantern(-140),
    far("rowHouse", 181, 14, 1, "houses"),
    tree("cherry", -180, 26, 1.05),
    tree("evergreen", 172, 110, 1),
    tree("cherry", 214, 150, 0.9),
    before("shrub", 170),
    before("shrub", -150, 18, 0.85),
  ],
  // Roofs over the quay, where Duskveil keeps watch.
  quayRoofs: [
    far("rowboat", -350, 14, 1),
    lantern(-134),
    far("tallHouse", -181, 16, 1, "houses"),
    far("tallHouse", 181, 14, 1, "houses"),
    lantern(134),
    tree("evergreen", 160, 122, 1.05),
    tree("cherry", -170, 150, 1),
    before("shrub", 160),
    before("shrub", 205, 20, 0.8),
    before("lilyPond", -166, 56),
  ],
  // The hedge maze: rows of it going back, cats cut from the green.
  maze: [
    far("hedgeWall", -181, 8, 1, "hedge"),
    far("topiaryCat", -168, 60, 0.95, "hedge"),
    far("hedgeWall", -182, 112, 1, "hedge"),
    far("hedgeWall", -186, 176, 0.95, "hedge"),
    far("hedgeCopy", 181, 8, 1, "hedge"),
    far("hedgeWall", 182, 98, 1, "hedge"),
    far("hedgeWall", 186, 160, 0.95, "hedge"),
    before("topiaryCat", -168, 10, 0.8),
    turned(before("topiaryCat", 176, 10, 0.8)),
  ],
  // Teahouse Row: Wick's door, lanterns on their cord across the way.
  teahouseRow: [
    far("rowHouse", -181, 12, 1, "houses"),
    lantern(-134),
    far("lanternLine", 181, 6, 1),
    tree("cherry", 164, 84, 1.05),
    tree("maple", -172, 104, 1.05),
    tree("evergreen", -204, 156, 0.95),
    before("shrub", 172),
    before("lilyPond", -172, 56),
  ],
  // The tall roofs, a copy up on one of them.
  highRoofs: [
    far("roofCopy", -181, 14, 1, "houses"),
    far("tallHouse", 181, 14, 1, "houses"),
    lantern(134),
    lantern(-134),
    tree("maple", 172, 130, 1.1),
    tree("cherry", -172, 170, 1),
    before("lilyPond", -172, 56),
    before("shrub", 176),
    before("shrub", 212, 22, 0.8),
  ],
  // The Lantern Workshop, its lanterns out to dry.
  workshop: [
    far("workshop", -182, 12, 1.02, "houses"),
    far("lanternLine", 181, 8, 1, "lines"),
    far("lanternLine", 182, 116, 0.95, "lines"),
    tree("cherry", -178, 130, 1.05),
    tree("evergreen", 200, 180, 0.95),
    before("shrub", -170),
    before("stoneLantern", 170, 6, 0.8),
  ],
  // The teahouse, the bridge over its lily pond, cherries in flower.
  teahouse: [
    far("teahouse", -250, 12, 1),
    far("bridge", 226, 6, 1.05),
    tree("maple", -186, 96, 1.05),
    tree("cherry", 172, 78, 1.1),
    tree("evergreen", 200, 160, 0.95),
    before("lilyPond", 172, 56),
    before("stoneLantern", -160, 6, 0.8),
    before("shrub", -205, 18, 0.85),
  ],
  // Under the Yard's wall: more of them, watching.
  yardWall: [
    far("hedgeCopy", -176, 8, 1),
    tree("maple", -176, 84, 1.1),
    far("yardPost", 142, 6, 1),
    far("yardWall", 184, 40, 0.95, "yard"),
    tree("cherry", 178, 96, 1.1),
    before("topiaryCat", -168, 10, 0.8),
    before("shrub", 176),
  ],
  // The Lantern Yard's gate behind the stop at the road's end, Inkpurr on
  // its roof; the wall goes on past it.
  lanternYard: [
    far("yardGate", 0, 30, 0.98),
    far("yardRun", 396, 26, 1),
    far("yardRun", 750, 26, 1),
    tree("cherry", 330, 60, 1.3),
    tree("evergreen", 450, 66, 1.25),
    tree("maple", 560, 60, 1.3),
    tree("cherry", 700, 66, 1.25),
    before("topiaryCat", 330, 10, 0.85),
    before("shrub", 420),
  ],
} satisfies Record<string, readonly SceneItem[]>;
